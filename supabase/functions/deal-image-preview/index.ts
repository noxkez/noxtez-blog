const siteOrigin = Deno.env.get("DEAL_PREVIEW_ORIGIN") || "https://ruruzen.github.io";
const projectUrl = Deno.env.get("SUPABASE_URL");
const publicKey = Deno.env.get("SUPABASE_ANON_KEY");
const cache = new Map();
const inFlight = new Map();

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": siteOrigin,
      "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Cache-Control": "no-store",
      "Vary": "Origin",
    },
  });
}

function httpsUrl(value) {
  if (typeof value !== "string" || value.length > 3000) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || !url.hostname.includes(".")) return null;
    return url;
  } catch {
    return null;
  }
}

async function resolveImage(product, key) {
  const endpoint = new URL("https://pro.microlink.io/");
  endpoint.searchParams.set("url", product.href);
  endpoint.searchParams.set("data.productImage.selector", "#landingImage, #imgBlkFront, img[itemprop=image]");
  endpoint.searchParams.set("data.productImage.attr", "src");
  endpoint.searchParams.set("data.productImage.type", "image");
  const options = { headers: { "x-api-key": key }, signal: AbortSignal.timeout(16000), redirect: "error" };
  const response = await fetch(endpoint, options);
  const result = await response.json().catch(() => null);
  let payload = result;
  let status = response.status;
  if (status === 400 || result?.code === "EBADDATA" || result?.code === "EINVALIDDATA") {
    for (const name of [...endpoint.searchParams.keys()]) {
      if (name.startsWith("data.")) endpoint.searchParams.delete(name);
    }
    const retry = await fetch(endpoint, options);
    status = retry.status;
    payload = await retry.json().catch(() => null);
  }
  if (status < 200 || status >= 300 || payload?.status === "error") {
    const code = payload?.code;
    const issue = typeof code === "string" && /^E[A-Z0-9_]{2,40}$/.test(code) ? code : "http-" + status;
    return { url: null, issue };
  }
  const data = payload?.data || {};
  for (const candidate of [data.productImage, data.image]) {
    const url = httpsUrl(candidate?.url);
    if (!url || url.href === data.logo?.url) continue;
    if ((candidate.width && candidate.width < 120) || (candidate.height && candidate.height < 120)) continue;
    return { url: url.href, issue: null };
  }
  return { url: null, issue: "missing" };
}

Deno.serve(async (request) => {
  const origin = request.headers.get("Origin");
  if (origin && origin !== siteOrigin) return json({ url: null, issue: "http-403" }, 403);
  if (request.method === "OPTIONS") return new Response(null, { headers: json({}).headers });
  if (request.method !== "POST") return json({ url: null, issue: "http-405" }, 405);
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ") || !projectUrl || !publicKey) {
    return json({ url: null, issue: "http-401" }, 401);
  }
  try {
    const headers = { Authorization: authorization, apikey: publicKey, "Content-Type": "application/json" };
    const authResponse = await fetch(projectUrl + "/auth/v1/user", { headers, signal: AbortSignal.timeout(3500) });
    if (!authResponse.ok) return json({ url: null, issue: "http-401" }, 401);
    const admin = await fetch(projectUrl + "/rest/v1/rpc/is_admin", {
      method: "POST", headers, body: "{}", signal: AbortSignal.timeout(3500),
    });
    if (!admin.ok || await admin.json() !== true) return json({ url: null, issue: "http-403" }, 403);
    const key = Deno.env.get("MICROLINK_API_KEY");
    if (!key) return json({ url: null, issue: "not-configured" }, 503);
    const input = await request.json().catch(() => null);
    const product = httpsUrl(input?.url);
    if (!product) return json({ url: null, issue: "invalid" }, 400);
    product.hash = "";
    const cached = cache.get(product.href);
    if (cached && cached.expires > Date.now()) return json(cached.result);
    if (inFlight.has(product.href)) return json(await inFlight.get(product.href));
    if (inFlight.size >= 2) return json({ url: null, issue: "ECONCURRENCY" }, 429);
    const pending = resolveImage(product, key).catch(error => ({
      url: null, issue: error?.name === "TimeoutError" ? "timeout" : "network",
    })).then(result => {
      if (cache.size >= 128) cache.delete(cache.keys().next().value);
      cache.set(product.href, { result, expires: Date.now() + (result.url ? 86400000 : 120000) });
      return result;
    }).finally(() => inFlight.delete(product.href));
    inFlight.set(product.href, pending);
    return json(await pending);
  } catch {
    return json({ url: null, issue: "network" }, 502);
  }
});
