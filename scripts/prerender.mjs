import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const outputDir = join(projectRoot, "dist");
const serverEntry = pathToFileURL(join(projectRoot, ".prerender", "entry-server.js")).href;
const { render, routeMetadata, routes } = await import(serverEntry);
const template = await readFile(join(outputDir, "index.html"), "utf8");

function escapeAttribute(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function withMetadata(html, pathname, metadata) {
  const canonical = `https://hamzaehsan.com${pathname}`;
  const title = escapeAttribute(metadata.title);
  const description = escapeAttribute(metadata.description);

  return html
    .replace(/<title>.*?<\/title>/s, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${description}" />`,
    )
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/, `<meta property="og:url" content="${canonical}" />`)
    .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/, `<meta property="og:title" content="${title}" />`)
    .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/, `<meta property="og:description" content="${description}" />`)
    .replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${title}" />`)
    .replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${description}" />`);
}

function articleMarkdown(rendered, data) {
  const turns = data.types_task_turns.activities.map(row =>
    "| " + row.task + " | " + row.direct + " | " + row.delegated + " |"
  ).join("\n");
  const body = rendered.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)[1];
  return body.slice(body.indexOf("<header>")).replace(/<!--.*?-->/g, "")
    .replace(/<figure\b[\s\S]*?<\/figure>/g, figure => figure.includes("Where Claude") ?
      "Where Claude’s turns went on the types task\n\n| Activity | Direct | Delegated |\n|:---|---:|---:|\n" + turns + "\n\n" : "")
    .replace(/<br\s*\/?>/g, " / ")
    .replace(/<h1>/g, "# ").replace(/<h2[^>]*>/g, "## ").replace(/<h3>/g, "### ")
    .replace(/<li>/g, "- ").replace(/<\/li>/g, "\n").replace(/<\/ul>/g, "\n")
    .replace(/<thead>(.*?)<\/thead>/g, (_, row) =>
      row + "|:---|" + "---:|".repeat(row.match(/<th\b/g).length - 1) + "\n")
    .replace(/<a href="([^"]+)"[^>]*>(.*?)<\/a>/g, (_, href, label) =>
      "[" + label + "](" + href.replace(/^\/Portfolio\//, "https://hamzaehsan97.github.io/Portfolio/") + ")")
    .replace(/<\/?strong>/g, "**").replace(/<\/?code>/g, String.fromCharCode(96))
    .replace(/<\/(h1|h2|h3|p|caption|table)>/g, "\n\n")
    .replace(/<tr>/g, "|").replace(/<\/tr>/g, "\n")
    .replace(/<(th|td)\b[^>]*>/g, " ").replace(/<\/(th|td)>/g, " |")
    .replace(/<[^>]+>/g, "").replaceAll("&#x27;", "'").replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&").trim() + "\n";
}

async function writeRoute(pathname, metadata) {
  const rendered = render(pathname);
  let html = withMetadata(
    template.replace('<div id="root"></div>', `<div id="root">${rendered}</div>`),
    pathname,
    metadata,
  );
  const destination = pathname === "/" ? join(outputDir, "index.html") : join(outputDir, pathname, "index.html");
  await mkdir(dirname(destination), { recursive: true });
  if (metadata.benchmark) {
    const url = "https://hamzaehsan.com" + pathname;
    const post = {
      "@context": "https://schema.org", "@type": "BlogPosting",
      headline: metadata.title, description: metadata.description, url,
      author: { "@type": "Person", name: metadata.benchmark.author, "@id": "https://hamzaehsan.com/#person" },
      datePublished: metadata.date, inLanguage: "en", mainEntityOfPage: url,
    };
    html = html.replace('property="og:type" content="website"', 'property="og:type" content="article"')
      .replace("</head>", [
        '<link rel="alternate" type="text/markdown" href="./index.md" />',
        '<link rel="alternate" type="application/json" href="./results.json" title="Benchmark data" />',
        '<script type="application/ld+json">' + JSON.stringify(post).replaceAll("<", "\\u003c") + "</script>",
        "</head>",
      ].join("\n"));
    await writeFile(join(dirname(destination), "index.md"), articleMarkdown(rendered, metadata.benchmark));
    await writeFile(join(dirname(destination), "results.json"), JSON.stringify(metadata.benchmark, null, 2) + "\n");
  }
  await writeFile(destination, html);
}

for (const pathname of routes) {
  await writeRoute(pathname, routeMetadata[pathname]);
}

const notFound = withMetadata(
  template.replace('<div id="root"></div>', `<div id="root">${render("/404/")}</div>`),
  "/404/",
  {
    title: "Page not found — Hamza Ehsan",
    description: "The requested page could not be found.",
  },
).replace(
  '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />',
  '<meta name="robots" content="noindex, follow" />',
);
await writeFile(join(outputDir, "404.html"), notFound);
await rm(join(projectRoot, ".prerender"), { recursive: true, force: true });
