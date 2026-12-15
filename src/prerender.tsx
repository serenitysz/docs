import { mkdir, readFile, writeFile } from "node:fs/promises";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App";

const template = await readFile("dist/index.html", "utf8");
const landing = renderToString(<StaticRouter location="/"><App /></StaticRouter>);
const shell = template.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "");
await mkdir("dist/docs", { recursive: true });
await writeFile("dist/404.html", shell.replace("index,follow,max-image-preview:large", "noindex"));
await writeFile("dist/docs/index.html", shell
  .replace(/<title>.*?<\/title>/, "<title>Serenity documentation — Go lint rules, CLI and configuration</title>")
  .replace(/(rel="canonical" href="|property="og:url" content=")([^"]+)"/g, '$1$2docs"'));
await writeFile("dist/index.html", template.replace('<div id="root"></div>', () => `<div id="root">${landing}</div>`));
