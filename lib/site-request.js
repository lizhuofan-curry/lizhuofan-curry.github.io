// Both gateways share the same regions. Keep the choice local to this tab.
const key = "zhuo-route-until";
let until = 0;
try {
  const stored = Number(sessionStorage.getItem(key));
  if (stored <= Date.now() + 120000) until = stored;
} catch {
  // Storage is optional in private browsing and during server rendering.
}
function preferBackup(enabled) {
  until = enabled ? Date.now() + 120000 : 0;
  try {
    sessionStorage.setItem(key, String(until));
  } catch {
    // The in-memory preference still works.
  }
}
// Coalesce concurrent public reads only. Never reuse a response after settlement.
const pending = new Map();
export function siteRequest(url, data) {
  if (data || !/^\/api\/community(?:\?|$)/.test(url)) return perform(url, data);
  if (!pending.has(url))
    pending.set(
      url,
      perform(url).finally(() => pending.delete(url))
    );
  return pending.get(url);
}
async function perform(url, data) {
  const [base, query] = url.split("?");
  if (base !== "/api/admin" && base !== "/api/community") throw new Error("未知接口");
  const options = {
    cache: "no-store",
    redirect: "error",
    ...(data && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
  };
  const send = (alternate) =>
    fetch(base + (alternate ? "/retry" : "") + (query ? "?" + query : ""), options);
  const alternate = Date.now() < until;
  let response;
  try {
    response = await send(alternate);
  } catch (error) {
    if (data) throw error;
  }
  // Only a confirmed pre-connect failure is safe to replay for writes.
  const disconnected =
    response?.status === 503 && response.headers.get("X-Site-Phase") === "connect";
  if (disconnected || (!data && (!response || [502, 503, 504].includes(response.status)))) {
    response = await send(!alternate);
    if (response.ok) preferBackup(!alternate);
  }
  const result = await response.json();
  if (!response.ok) {
    throw Object.assign(new Error(result.error || "连接失败，请稍后再试。"), {
      status: response.status,
      remembered: result.remembered,
    });
  }
  return result;
}
