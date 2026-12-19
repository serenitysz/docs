import { rewrite } from "@vercel/functions";

export const config = { matcher: ["/docs", "/docs/:path*"] };

// Agents that ask for Markdown get the page's .md twin at the same URL.
export default function middleware(request: Request) {
  const url = new URL(request.url);
  if (url.pathname.endsWith(".md") || !request.headers.get("accept")?.includes("text/markdown")) return;
  url.pathname = url.pathname.replace(/\/$/, "") + ".md";
  return rewrite(url);
}
