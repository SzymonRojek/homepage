// Runs after `vite build`: renders every page of the site in Node and writes
// each into an index.html of its own (the homepage into dist/index.html, the
// references into dist/references/index.html, a strategy page into
// dist/this-site/<slug>/index.html), so search engines
// and AI tools that don't run JavaScript read the whole page. In the browser
// the app takes this static copy over, or draws the page anew for a dark
// theme or a case-study address (src/index.tsx).
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";

const serverDir = resolve("node_modules/.cache/prerender");
const page = resolve("dist/index.html");
const emptyRoot = '<div id="root"></div>';
const viewport =
  '<meta name="viewport" content="width=device-width, initial-scale=1" />';
// Inline scripts only: the ones with a src are covered by 'self'.
const inlineScript = /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;
const externalImage = /<img\b[^>]*\bsrc="(https:\/\/[^"]+)"/g;

await build({
  logLevel: "warn",
  // One self-contained file, so Node needs nothing else to run it.
  ssr: { noExternal: true },
  build: {
    ssr: "src/entry-server.tsx",
    outDir: serverDir,
    emptyOutDir: true,
    copyPublicDir: false,
    rolldownOptions: { output: { entryFileNames: "[name].mjs" } },
  },
});

// Another page's head in place of the homepage's: its title, its
// description (og:description is a copy of it), its own address. Each
// pattern holds what stays before the value; each must find its tag, or the
// page would go out with the homepage's head.
const headTags = (head: { title: string; description: string; url: string }) =>
  [
    [/(<title>)[^<]*/, head.title],
    [/(name="description"\s+content=")[^"]*/, head.description],
    [/(rel="canonical"\s+href=")[^"]*/, head.url],
    [/(property="og:url"\s+content=")[^"]*/, head.url],
    [/(property="og:title"\s+content=")[^"]*/, head.title],
    [/(property="og:description"\s+content=")[^"]*/, head.description],
  ] as const;

const escapeAttribute = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

try {
  const { render, sitePaths } = (await import(
    pathToFileURL(resolve(serverDir, "entry-server.mjs")).href
  )) as typeof import("../src/entry-server");
  // Read once: the homepage is written over it.
  const template = await readFile(page, "utf8");
  const missing = ["</head>", "<body>", emptyRoot, viewport].filter(
    (part) => !template.includes(part),
  );

  if (missing.length > 0) {
    throw new Error(`Prerender: dist/index.html lacks ${missing.join(", ")}.`);
  }

  for (const path of sitePaths) {
    const { html, preloads, css, jsonLd, head } = render(path);

    if (!html) {
      throw new Error(`Prerender: ${path} rendered empty.`);
    }

    // Replacer functions, so a "$" in the page is never read as a pattern.
    // The marks let index.html hide the copy for a dark theme and the app
    // clean up once it has the page (usePrerenderCleanup).
    let prerendered = template
      .replace(
        "</head>",
        () =>
          `${preloads}<script type="application/ld+json">${jsonLd}</script><style data-prerendered>${css}</style></head>`,
      )
      .replace("<body>", () => "<body data-prerendered>")
      .replace(emptyRoot, () => `<div id="root">${html}</div>`);

    if (head) {
      const safe = {
        title: escapeAttribute(head.title),
        description: escapeAttribute(head.description),
        url: escapeAttribute(head.url),
      };
      for (const [tag, value] of headTags(safe)) {
        if (!tag.test(prerendered)) {
          throw new Error(`Prerender: no ${tag} in the head for ${path}.`);
        }
        prerendered = prerendered.replace(
          tag,
          (_match, before: string) => `${before}${value}`,
        );
      }
    }

    // GitHub Pages serves the page as it is and cannot send headers, so the
    // content security policy travels in the page itself. A meta tag can't
    // carry frame-ancestors or HSTS; those wait for a proxy in front of it.
    // The hashes are taken off the page about to be written, so an inline
    // script can never fall out of step with the policy that allows it, and
    // the dev server (index.html) is left unpoliced, with its own inline
    // scripts for hot reloading.
    const hashes = [...prerendered.matchAll(inlineScript)].map(
      ([, code]) =>
        `'sha256-${createHash("sha256").update(code).digest("base64")}'`,
    );

    if (hashes.length === 0) {
      throw new Error(
        `Prerender: no inline script was found in ${path}, so it would load with its own scripts blocked.`,
      );
    }

    // External images are read off the page too, each allowed by its own
    // directory and nothing wider. There are none at the moment: the live
    // CI badge, in the site's case study, was the only one, and the case
    // study left the site with the strategy's hub on 2026-12-13.
    const imageDirectories = [
      ...new Set(
        [...prerendered.matchAll(externalImage)].map(([, source]) => {
          const { origin, pathname } = new URL(source);
          return `${origin}${pathname.replace(/[^/]*$/, "")}`;
        }),
      ),
    ];

    const policy = [
      "default-src 'self'",
      `script-src 'self' ${hashes.join(" ")}`,
      // styled-components writes the page's styles into the document as the
      // app renders, and the build's copy carries them inline as well.
      "style-src 'self' 'unsafe-inline'",
      ["img-src 'self'", ...imageDirectories].join(" "),
      "font-src 'self'",
      "connect-src 'self'",
      "base-uri 'self'",
      "form-action 'none'",
      "object-src 'none'",
      "frame-src 'none'",
    ].join("; ");

    // "/" is dist/index.html; "/this-site/risks/" dist/this-site/risks/index.html,
    // which GitHub Pages serves at that address.
    const file = resolve("dist", `.${path}`, "index.html");
    await mkdir(dirname(file), { recursive: true });
    await writeFile(
      file,
      prerendered.replace(
        viewport,
        () =>
          `${viewport}\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`,
      ),
    );
    console.log(`Prerendered ${path} into ${file}`);
  }
} finally {
  await rm(serverDir, { recursive: true, force: true });
}
