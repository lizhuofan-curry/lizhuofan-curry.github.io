// Restrict retries to known, same-origin paths before any data reached the backend.
const preferRetryUntil = new Map();
export async function siteRequest(url, data) {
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
  const alternate = Date.now() < (preferRetryUntil.get(base) || 0);
  let response = await send(alternate);
  if (response.status === 503 && response.headers.get("X-Site-Phase") === "connect") {
    response = await send(!alternate);
    if (response.ok) preferRetryUntil.set(base, alternate ? 0 : Date.now() + 120000);
  }
  const result = await response.json();
  if (!response.ok) {
    throw Object.assign(new Error(result.error || "连接失败，请稍后再试。"), {
      status: response.status,
    });
  }
  return result;
}
