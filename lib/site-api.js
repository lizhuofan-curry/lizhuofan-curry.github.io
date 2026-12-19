import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { request as httpsRequest } from "node:https";
import { createHmac, randomBytes } from "node:crypto";

const site = "https://www.zhuofan.me";
const servername = "origin.zhuofan.me";
const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex",
  Vary: "Cookie",
};
const reply = (status, body) => NextResponse.json(body, { status, headers });
const fail = (status, error) => reply(status, { error });
const valid = (s) => /^[a-f0-9]{64}$/.test(s || "");

async function upstream(...args) {
  try {
    return await attempt(...args, 3800);
  } catch (error) {
    // Never replay a request after a connection was established.
    if (error.phase !== "connect") throw error;
    return attempt(...args, args[5] === "public" ? 3800 : 1600);
  }
}

function attempt(config, path, method, body, session, peer, device, timeout) {
  // Never forward arbitrary request headers, cookies, paths or redirects.
  return new Promise((resolve, reject) => {
    let phase = "connect";
    const req = httpsRequest(
      {
        hostname: config.address,
        port: config.port || 443,
        servername,
        ca: config.cert,
        rejectUnauthorized: true,
        method,
        path,
        signal: AbortSignal.timeout(9500),
        headers: {
          host: servername,
          "x-site-auth": config.token,
          "x-site-peer": peer === "public" ? randomBytes(32).toString("hex") : peer,
          "x-site-session": session,
          ...(device && { "x-site-device": device }),
          "content-type": "application/json",
          "content-length": body.length,
        },
      },
      (res) => {
        phase = "response";
        const parts = [];
        let length = 0;
        res.on("data", (part) => {
          length += part.length;
          if (length > 512 * 1024) res.destroy(new Error("Response too large"));
          else parts.push(part);
        });
        res.on("error", reject);
        res.on("end", () => {
          try {
            const status = res.statusCode;
            if (status >= 300 && status < 400) throw new Error("Unexpected redirect");
            resolve({
              status,
              payload: JSON.parse(Buffer.concat(parts).toString()),
              session: res.headers["x-site-session"],
              device: res.headers["x-site-device"],
            });
          } catch (e) {
            reject(e);
          }
        });
      }
    );
    const connecting = setTimeout(() => {
      if (phase === "connect") req.destroy(new Error("Connect timeout"));
    }, timeout);
    req.once("close", () => clearTimeout(connecting));
    req.on("socket", (socket) => {
      if (!socket.connecting) {
        phase = "request";
        return;
      }
      socket.once("connect", () => {
        phase = "tls";
      });
      socket.once("secureConnect", () => {
        phase = "request";
      });
    });
    req.on("error", (e) => {
      e.phase = phase;
      reject(e);
    });
    req.end(body);
  });
}

export async function route(req, admin) {
  const development = !process.env.VERCEL && process.env.ZHUO_TEST_ORIGIN;
  const origin = development || site;
  if (req.headers.get("host") !== new URL(origin).host) return fail(404, "未开放");
  const post = req.method === "POST";
  const url = new URL(req.url);
  if (url.search.length > 800) return fail(400, "请求过长");
  if (post && req.headers.get("origin") !== origin) return fail(403, "只允许本站提交");
  if (post && req.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
    return fail(415, "请使用 JSON");
  const likes = !admin && (post ? url.searchParams.get("like") === "1" : url.searchParams.has("slug"));
  const cookie = admin ? "zhuo-session" : likes ? "zhuo-likes" : "zhuo-reader";
  const name = development ? cookie : "__Secure-" + cookie;
  const existing = req.cookies.get(name)?.value;
  const deviceName = development ? "zhuo-device" : "__Host-zhuo-device";
  const device = admin && req.cookies.get(deviceName)?.value;
  const remembered = valid(device);
  if (admin && !post && !valid(existing)) return reply(401, { error: "请先登录后台", remembered });
  let session = valid(existing) ? existing : "";
  if (!admin && post && !session) session = randomBytes(32).toString("hex");
  const path = admin ? "/api/admin" : "/api/community";
  let body = Buffer.alloc(0);
  if (post) {
    const max = admin
      ? session && url.searchParams.get("editor") === "1"
        ? 262144
        : session && (url.searchParams.get("profile") === "1" || url.searchParams.get("moments")==="1" || url.searchParams.get("reply")==="1")
          ? 8192
          : 2048
      : 8192;
    if (Number(req.headers.get("content-length")) > max) return fail(413, "请求过大");
    const reader = req.body?.getReader();
    if (!reader) return fail(400, "请求无效");
    const parts = [];
    let size = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > max) {
        await reader.cancel();
        return fail(413, "请求过大");
      }
      parts.push(value);
    }
    body = Buffer.concat(parts);
  }
  try {
    const config = JSON.parse(process.env.ZHUO_LIVE_ORIGIN);
    // Short-lived pseudonymous rate limit key. Never send the browser IP to the origin.
    const ip =
      req.headers.get("x-vercel-forwarded-for") || req.headers.get("x-forwarded-for") || "local";
    const peer = createHmac("sha256", config.token)
      .update(Math.floor(Date.now() / 3600000) + "|" + ip)
      .digest("hex");
    const data = await upstream(
      config,
      path + url.search,
      req.method,
      body,
      session,
      peer,
      post && remembered ? device : ""
    );
    if (!post && data.status === 200 && url.searchParams.has("image") && data.payload?.image) {
      return new NextResponse(Buffer.from(data.payload.image, "base64"), {
        headers: {
          ...headers,
          "Content-Type": data.payload.image.startsWith("/9j/") ? "image/jpeg" : "image/webp",
          "Cross-Origin-Resource-Policy": "same-origin",
          "Cache-Control": admin ? "private, no-store" : "private, no-cache",
        },
      });
    }
    if (admin && post && data.status === 200 && url.searchParams.get("editor") === "1") {
      const action = JSON.parse(body.toString()).action;
      if (
        ["saveSeries", "publish", "withdraw", "project", "trash", "untrash", "schedule", "cancel"].includes(
          action
        )
      )
        revalidateTag("published-articles", { expire: 0 });
    }
    const change = admin && post && data.device;
    const forget = change === "forget";
    const enroll = data.status === 200 && valid(change) && valid(data.session);
    if (admin && (data.status === 401 || data.payload?.ok || data.payload?.posts))
      data.payload.remembered = !!(enroll || (remembered && !forget));
    const response = reply(data.status, data.payload);
    if (forget || enroll)
      response.cookies.set(deviceName, forget ? "" : change, {
        secure: !development,
        httpOnly: true,
        sameSite: "strict",
        path: "/",
        maxAge: forget ? 0 : 30 * 86400,
      });
    if (post && response.ok && (!admin || valid(data.session) || data.session === "logout")) {
      const ttl = admin ? (data.session === "logout" ? 0 : 28800) : likes ? 180 * 86400 : 1800;
      response.cookies.set(name, admin ? (ttl ? data.session : "") : session, {
        secure: !development,
        httpOnly: true,
        sameSite: "strict",
        path,
        maxAge: ttl,
      });
    }
    return response;
  } catch (e) {
    console.warn("Site API unavailable", e.code || e.name);
    const response = fail(503, "服务暂时无法连接，请稍后再试。");
    if (e.phase) response.headers.set("X-Site-Phase", e.phase);
    return response;
  }
}

export async function publicContent(slug) {
  if (!process.env.ZHUO_LIVE_ORIGIN) return null;
  const config = JSON.parse(process.env.ZHUO_LIVE_ORIGIN);
  const query = slug === undefined ? "catalog=1" : "content=" + encodeURIComponent(slug);
  // Avoid an extra round trip on healthy connections. Only published GETs
  // can fall back to the independent public route, never a session or a write.
  try {
    const result = await upstream(
      config,
      "/api/community?" + query,
      "GET",
      Buffer.alloc(0),
      "",
      "public",
      ""
    );
    if (result.status !== 200) throw new Error("catalog unavailable");
    return result.payload;
  } catch (error) {
    if (process.env.VERCEL_ENV !== "production") throw error;
    const response = await fetch(site + "/api/community/retry?" + query, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(6500),
    });
    if (!response.ok) throw error;
    const data = await response.json();
    if (slug === undefined ? Array.isArray(data?.items) : data && "article" in data) return data;
    throw error;
  }
}
