import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { posix } from "node:path";

// Match case exactly even on a Windows checkout. GitHub uses the Git path.
const files = new Set(
  execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
  })
    .split("\0")
    .filter((path) => path && existsSync(path)),
);
const directories = new Set();
for (const file of files) {
  let parent = posix.dirname(file);
  while (parent !== "." && !directories.has(parent)) {
    directories.add(parent);
    parent = posix.dirname(parent);
  }
}
const index = "docs/README.md";
const indexed = new Set([index]);
const pages = [...files].filter((file) => file.endsWith(".md"));
const images = new Set(
  [...files].filter(
    (file) => file.startsWith("docs/screenshots/") && file.endsWith(".png"),
  ),
);
const linked = new Set();
let links = 0;
const errors = [];
for (const file of pages) {
  const source = readFileSync(file, "utf8").replace(
    /^```[^\n]*\n[\s\S]*?^```/gm,
    "",
  );
  function checkLink(href, image, label) {
    if (/^(?:[a-z]+:|#|\/\/)/i.test(href)) return;
    const path = posix
      .join(posix.dirname(file), decodeURIComponent(href.split(/[?#]/)[0]))
      .replace(/\/$/, "");
    if (!files.has(path) && !directories.has(path)) errors.push(file + " -> " + href);
    if (file === index) indexed.add(path);
    if (image && !label.trim())
      errors.push(file + " missing alt text for " + href);
    if (images.has(path) && file.startsWith("docs/screenshots/")) linked.add(path);
    links++;
  }
  for (const [, image, label, href] of source.matchAll(
    /(!?)\[([^\]\n]*)\]\(((?:[^\s()]|\([^()\s]*\))+)\)/g,
  )) {
    checkLink(href, image, label);
  }
  for (const [tag, name, href] of source.matchAll(
    /<(img|a)\s[^>]*?\b(?:src|href)="([^"]+)"[^>]*>/gi,
  )) {
    checkLink(
      href,
      name.toLowerCase() === "img",
      tag.match(/\balt="([^"]*)"/i)?.[1] ?? "",
    );
  }
}
for (const page of pages) {
  if (!indexed.has(page)) errors.push("Missing from documentation index: " + page);
}
for (const path of images) {
  if (!linked.has(path)) errors.push("Unlinked screenshot " + path);
  const variant = path.match(/-(mobile|desktop)\.png$/)?.[1];
  if (variant) {
    const other = variant === "mobile" ? "desktop" : "mobile";
    const pair = path.replace("-" + variant + ".png", "-" + other + ".png");
    if (!images.has(pair)) errors.push("Missing screenshot " + pair);
  }
  const bytes = readFileSync(path);
  if (
    bytes.length < 33 ||
    bytes.toString("hex", 0, 8) !== "89504e470d0a1a0a" ||
    bytes.toString("ascii", 12, 16) !== "IHDR" ||
    bytes.toString("ascii", bytes.length - 8, bytes.length - 4) !== "IEND" ||
    bytes.readUInt32BE(16) !== (variant === "mobile" ? 390 : 1280) ||
    !bytes.readUInt32BE(20)
  )
    errors.push("Unexpected PNG " + path);
}
console.log({
  pages: pages.length,
  links,
  screenshots: images.size,
  errors: errors.length,
});
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
}
