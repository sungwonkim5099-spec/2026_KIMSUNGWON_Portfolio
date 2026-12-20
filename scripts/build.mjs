import { build } from "esbuild";
import { constants, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = join(root, "dist");
const cloudflare = process.argv.includes("--cloudflare");
const read = (file) => readFileSync(join(root, file), "utf8");
const license = read("vendor/lenis-1.3.26/LICENSE");
const bundles = new Map();

// 원본 HTML의 순서와 공통 스크립트의 변수 범위를 유지한다.
// esbuild가 스크롤 모듈도 같은 JS에 넣고 내용에 따라 파일명을 바꾼다.
async function bundle(name, styles, scripts) {
  const key = JSON.stringify([styles, scripts]);
  if (bundles.has(key)) return bundles.get(key);

  const imports = styles.map((path) => `import "./${path}";`).join("\n");
  const source = scripts.map(read).join("\n;\n");
  const { outputFiles } = await build({
    stdin: { contents: imports + "\n" + source, resolveDir: root, sourcefile: name + ".js" },
    absWorkingDir: root,
    bundle: true,
    format: "iife",
    target: "es2020",
    charset: "utf8",
    minify: true,
    banner: { js: `/*! Lenis\n${license} */` },
    external: ["./assets/*"],
    // CSS의 상대 경로를 원본 assets 기준으로 계산하고 결과만 dist에 쓴다.
    outdir: "assets",
    entryNames: name + "-[hash]",
    write: false,
  });
  const files = {};
  for (const { path, contents } of outputFiles) {
    writeFileSync(join(dist, "assets", basename(path)), contents);
    files[path.split(".").pop()] = basename(path);
  }
  if (!files.css || !files.js) throw new Error(`${name} CSS/JS 생성 실패`);
  bundles.set(key, files);
  console.log(`${name} → ${files.css}, ${files.js}`);
  return files;
}

async function render(page) {
  const html = read(page);
  const styleTag = /<link rel="stylesheet" href="(\.\.?\/[^"]+)">/g;
  const scriptTag = /<script defer src="(\.\.?\/[^"]+)"><\/script>/g;
  const paths = (tag) => Array.from(html.matchAll(tag), ([, url]) => {
    const path = join(dirname(page), url.split("?")[0]);
    if (path.startsWith("../")) throw new Error(`잘못된 경로: ${url}`);
    return path;
  });
  const styles = paths(styleTag);
  const scripts = paths(scriptTag);
  // /about, /works, /elsewhere의 기존 이동 페이지는 그대로 보존한다.
  if (!styles.length && !scripts.length) return html;
  if (!styles.length || !scripts.length) throw new Error(`${page}의 CSS/JS 경로 확인 필요`);

  const { css, js } = await bundle(page === "index.html" ? "home" : "project", styles, scripts);
  const assets = relative(dirname(page), "assets") + "/";
  const replaceGroup = (input, pattern, replacement) => {
    const first = input.search(pattern);
    return input.replace(pattern, (match, url, offset) => offset === first ? replacement : "");
  };
  const withStyle = replaceGroup(html, styleTag, `<link rel="stylesheet" href="${assets}${css}">`);
  return replaceGroup(withStyle, scriptTag, `<script defer src="${assets}${js}"></script>`);
}

const pages = ["index.html"];
for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name.startsWith(".") ||
      ["dist", "node_modules", "assets", "vendor"].includes(entry.name)) continue;
  const page = join(entry.name, "index.html");
  if (existsSync(join(root, page))) pages.push(page);
}

rmSync(dist, { recursive: true, force: true });
// 원본 JPG는 작업 폴더에 보관하고 배포할 때는 같은 해상도의 WebP만 복사한다.
const original = join("assets", "calmato", "14_calmato.jpg");
function copyAssets(folder) {
  for (const entry of readdirSync(join(root, folder), { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const file = join(folder, entry.name);
    if (entry.isDirectory()) {
      copyAssets(file);
      continue;
    }
    if (!entry.isFile() || file === original) continue;
    const source = join(root, file);
    if (cloudflare && statSync(source).size > 25 * 1024 * 1024) {
      throw new Error(`Cloudflare Pages 파일 용량 초과(25 MiB): ${file}`);
    }
    // macOS의 한글 파일명을 HTML 주소와 같은 형태로 복사한다.
    const target = join(dist, file.normalize("NFC"));
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(source, target, constants.COPYFILE_FICLONE | constants.COPYFILE_EXCL);
  }
}
copyAssets("assets");
for (const page of pages) {
  // Pages는 /slug.html을 /slug로 제공하므로 기존 공유 주소를 그대로 쓸 수 있다.
  const target = join(dist, cloudflare ? page.replace(/\/index\.html$/, ".html").normalize("NFC") : page);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, await render(page));
}
if (cloudflare) {
  const headers = [...bundles.values()].flatMap(({ css, js }) => [css, js])
    .map(name => `/assets/${name}\n  Cache-Control: public, max-age=31536000, immutable`);
  writeFileSync(join(dist, "_headers"), headers.join("\n") + "\n");
  writeFileSync(join(dist, "_redirects"), "/assets/calmato/14_calmato.jpg /assets/calmato/14_calmato.webp 301\n");
  writeFileSync(join(dist, "404.html"), '<!doctype html><html lang="ko"><meta charset="utf-8"><title>Kim Sung Won</title><p>페이지를 찾을 수 없습니다.</p><a href="/">포트폴리오로 돌아가기</a></html>');
}
console.log(`배포 파일 ${pages.length}개 페이지 생성 완료`);
