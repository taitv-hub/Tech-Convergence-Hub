import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const output = resolve(root, "out");
const dist = resolve(root, "dist");

rmSync(dist, { recursive: true, force: true });
mkdirSync(resolve(dist, "client"), { recursive: true });
mkdirSync(resolve(dist, "server"), { recursive: true });
mkdirSync(resolve(dist, ".openai"), { recursive: true });

cpSync(output, resolve(dist, "client"), { recursive: true });
writeFileSync(resolve(dist, ".openai", "hosting.json"), readFileSync(resolve(root, ".openai", "hosting.json")));

writeFileSync(resolve(dist, "server", "index.js"), `const withStaticHeaders = (response) => {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const direct = await env.ASSETS.fetch(request);
    if (direct.status !== 404 || url.pathname.includes(".")) return withStaticHeaders(direct);
    const htmlUrl = new URL(url.pathname.replace(/\\/$/, "") + ".html", url);
    const htmlResponse = await env.ASSETS.fetch(new Request(htmlUrl, request));
    if (htmlResponse.status !== 404) return withStaticHeaders(htmlResponse);
    const notFound = await env.ASSETS.fetch(new Request(new URL("/404.html", url), request));
    return new Response(notFound.body, { status: 404, headers: notFound.headers });
  },
};
`);

console.log("Prepared Sites deployment bundle in dist/");
