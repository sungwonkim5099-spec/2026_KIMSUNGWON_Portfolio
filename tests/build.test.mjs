import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { Script, runInNewContext } from "node:vm";

const read = (path) => readFileSync(path, "utf8");
const config = JSON.parse(read("vercel.json"));
const dist = config.outputDirectory;
const base = new URL("https://portfolio.test/");
const window = {};
runInNewContext(read("projects.js"), { window });
const projects = window.PORTFOLIO_PROJECT_SEQUENCE.map(({ href }) => href);

test("홈과 상세 화면은 각자 CSS와 JS 한 개씩 사용하고 상세 화면끼리 파일을 공유한다", () => {
  const pairs = new Set();
  for (const slug of ["", ...projects]) {
    const page = join(dist, slug, "index.html");
    const html = read(page);
    const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)];
    const styles = [...html.matchAll(/rel="stylesheet" href="([^"]+)"/g)];
    assert.equal(scripts.length, 1, page);
    assert.equal(styles.length, 1, page);
    const files = [scripts[0][1], styles[0][1]].map((href) => {
      const url = new URL(href, new URL(slug, base));
      assert.match(url.pathname, /^\/assets\/(home|project)-[A-Z0-9]+\.(js|css)$/);
      assert.ok(existsSync(join(dist, url.pathname)), href);
      return url.pathname;
    });
    pairs.add(files.join(","));
    assert.ok(!slug || !slug.endsWith("/"), `불필요한 리디렉션: ${slug}`);
  }
  assert.equal(pairs.size, 2);
});

test("스크롤 모듈은 별도 요청 없이 포함되고 스타일의 이미지 경로가 유효하다", () => {
  for (const file of readdirSync(join(dist, "assets"))) {
    if (file.endsWith(".js")) {
      const code = read(join(dist, "assets", file));
      new Script(code);
      assert.match(code, /lenis-smooth/);
      assert.doesNotMatch(code, /\bimport\s*\(|lenis\.mjs/);
    }
    if (file.endsWith(".css")) {
      const style = read(join(dist, "assets", file));
      for (const [, src] of style.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
        const url = new URL(src, new URL("assets/" + file, base));
        if (url.origin === base.origin) assert.ok(existsSync(join(dist, url.pathname)), src);
      }
    }
  }
});

test("각 페이지가 참조한 이미지와 동영상이 배포 폴더에 있다", () => {
  for (const page of readdirSync(dist, { recursive: true }).filter((file) => file.endsWith("index.html"))) {
    const html = read(join(dist, page));
    for (const [, path] of html.matchAll(/\b(?:src|href|poster)="([^"]+)"/g)) {
      const url = new URL(path, new URL(page, base));
      if (url.origin !== base.origin || !url.pathname.startsWith("/assets/")) continue;
      assert.ok(existsSync(join(dist, decodeURIComponent(url.pathname))), page + " → " + path);
    }
  }
});

test("기존 공유 주소의 이동 대상과 쿼리를 그대로 유지한다", () => {
  for (const slug of ["works", "about", "elsewhere"]) {
    const page = join(slug, "index.html");
    assert.equal(read(join(dist, page)), read(page));
  }
});

test("HTML과 파비콘은 짧게, 버전이 있는 파일은 길게 캐시한다", () => {
  function policy(path) {
    const rules = config.headers.filter(({ source }) => new RegExp("^" + source + "$").test(path));
    assert.equal(rules.length, 1, path);
    return rules[0].headers.find(({ key }) => key === "Cache-Control").value;
  }
  for (const path of ["/", "/ace", "/calmato-dashboard"]) {
    assert.equal(policy(path), "public, max-age=60, must-revalidate");
  }
  assert.match(policy("/assets/favicon.png"), /max-age=86400,/);
  assert.match(policy("/assets/home-ABCD1234.js"), /max-age=31536000, immutable/);
  assert.match(policy("/assets/project-ABCD1234.css"), /max-age=31536000, immutable/);
});
