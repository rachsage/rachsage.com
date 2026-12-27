// Builds the site: content/*.md + theme/ -> _site/
//   npm start       local site with live reload (node build.mjs --serve)
//   npm run build   one-off build (node build.mjs)
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { HtmlBasePlugin, InputPathToUrlTransformPlugin } from "@11ty/eleventy";

export default function (config) {
  const site = () => JSON.parse(readFileSync("./site.json", "utf8"));
  config.addGlobalData("site", () => site());
  config.addWatchTarget("./site.json");

  // Pages keep their old addresses: content/about.md -> /about
  config.addGlobalData("permalink", () => (data) =>
    `${data.page.filePathStem}.html`,
  );
  config.addUrlTransform(({ url }) =>
    url.endsWith(".html") ? url.slice(0, -".html".length) : undefined,
  );
  config.addGlobalData("layout", "page.njk");

  // Links are written to the file, "about.md", so they also work in a markdown preview
  config.addPlugin(InputPathToUrlTransformPlugin);
  config.addPlugin(HtmlBasePlugin); // applies PATH_PREFIX

  config.addPassthroughCopy("content/images");

  // Site Editor saves a picture in several widths, "photo-672w.jpg" and "photo-1344w.jpg".
  // A page names one of them; this lists the others too, and the browser picks the best fit.
  config.amendLibrary("md", (md) => {
    const sizes = "(min-width: 45rem) 42rem, calc(100vw - 3rem)"; // how wide style.css shows a picture
    const image = md.renderer.rules.image;
    md.renderer.rules.image = (tokens, i, ...rest) => {
      const [, folder, name, type] = tokens[i].attrGet("src").match(/^((?:\.\.\/)*images\/)([^/]+)-\d+w(\.\w+)$/) ?? [];
      const files = name && existsSync("content/images") ? readdirSync("content/images") : [];
      const widths = files
        .filter((file) => file.startsWith(`${name}-`) && file.endsWith(`w${type}`))
        .map((file) => file.slice(name.length + 1, -type.length - 1))
        .filter((width) => /^\d+$/.test(width))
        .sort((a, b) => a - b);
      if (widths.length > 1) {
        tokens[i].attrSet("srcset", widths.map((w) => `${folder}${name}-${w}w${type} ${w}w`).join(", "));
        tokens[i].attrSet("sizes", sizes);
      }
      return image(tokens, i, ...rest);
    };
  });
  config.addPassthroughCopy({ "theme/assets": "assets" });

  // A page's title: "title" in its front matter, else its first heading.
  // Returned as HTML-safe text.
  config.addFilter("pageTitle", (title, html) => {
    if (title) return String(title).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const h1 = html?.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
    return h1?.replace(/<[^>]+>/g, "").trim();
  });

  // Splits a page at its "## " headings, so a theme can lay out and link to each part:
  // { intro, items: [{ id, title, html }] }. title and html are HTML-safe; html excludes the heading.
  config.addFilter("sections", (html) => {
    const [intro, ...parts] = html.split(/(?=<h2[\s>])/i);
    const used = new Set();
    const items = parts.map((part) => {
      const [heading, title] = part.match(/^<h2[^>]*>([\s\S]*?)<\/h2>/i);
      const slug = config.getFilter("slugify")(title.replace(/<[^>]+>|&[#\w]+;/g, "")) || "section";
      let id = slug;
      for (let n = 2; used.has(id); n++) id = `${slug}-${n}`;
      used.add(id);
      return { id, title, html: part.slice(heading.length).trim() };
    });
    return { intro, items };
  });

  return {
    dir: { input: "content", includes: "../theme", output: "_site" },
    templateFormats: ["md"],
    markdownTemplateEngine: false, // text like {{ this }} is left alone
    pathPrefix: process.env.PATH_PREFIX || "/",
  };
}

// Eleventy loads this file as its config; run directly, it starts Eleventy.
const self = fileURLToPath(import.meta.url);
if (process.argv[1] === self) {
  const cli = fileURLToPath(new URL("./node_modules/@11ty/eleventy/cmd.cjs", import.meta.url));
  const args = [cli, "--config=build.mjs", ...process.argv.slice(2)];
  const { status } = spawnSync(process.execPath, args, {
    cwd: fileURLToPath(new URL(".", import.meta.url)),
    stdio: "inherit",
  });
  process.exitCode = status ?? 1;
}
