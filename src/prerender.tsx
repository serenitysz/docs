import { mkdir, readFile, writeFile } from "node:fs/promises";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App";
import DocsLayout from "./components/docs/DocsLayout";
import { allPages, site } from "./pages/docs/content";
import { markdownPath } from "./pages/docs/markdown";

const template = await readFile("dist/index.html", "utf8");
function render(html: string, location: string) {
  const body = renderToString(<StaticRouter location={location}><App Docs={DocsLayout} /></StaticRouter>);
  return html.replace('<div id="root"></div>', () => `<div id="root" data-route="${location}">${body}</div>`);
}

const shell = template.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "");
await writeFile("dist/404.html", shell.replace("index,follow,max-image-preview:large", "noindex"));
for (const page of allPages) {
  const title = (page.rule ? page.title + " rule" : page.title) + " — Serenity Docs";
  const html = shell
    .replace(/<title>.*?<\/title>/, `<title>${title}</title>\n    <link rel="alternate" type="text/markdown" href="${markdownPath(page)}" />`)
    .replace(/(rel="canonical" href="|property="og:url" content=")[^"]+"/g, `$1${site}${page.path}"`)
    .replace(/(property="og:title" content=")[^"]+"/, `$1${title}"`)
    .replace(/((?:name="description"|property="og:description") content=")[^"]+"/g, (_, attr) => `${attr}${page.intro.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"`);
  await mkdir("dist" + page.path, { recursive: true });
  await writeFile("dist" + page.path + "/index.html", render(html, page.path));
}
await writeFile("dist/index.html", render(template, "/"));
await writeFile("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["/", ...allPages.map(p => p.path)].map(path => `  <url><loc>${site}${path}</loc></url>`).join("\n")}
</urlset>\n`);
