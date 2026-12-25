import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

// a shared link unfurls with a picture: the built page head carries the eight share tags once each,
// the card image ships byte for byte, and it stays out of the offline shell (nothing in the game uses it)
const HOST = "https://zap.royashbrook.com";
const SHARE = {
  "og:title": "zap",
  "og:description": "a cosy capsule puzzle for kids.",
  "og:url": `${HOST}/`,
  "og:type": "website",
  "og:image": `${HOST}/og.png`,
  "og:image:width": "1280",
  "og:image:height": "640",
  "twitter:card": "summary_large_image",
};

test("the built page carries each share tag once, with its value", () => {
  const head = readFileSync("dist/index.html", "utf8").match(/<head>([\s\S]*?)<\/head>/)[1];
  const metas = [...head.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => ({
    key: tag.match(/\b(?:property|name)="([^"]*)"/)?.[1],
    content: tag.match(/\bcontent="([^"]*)"/)?.[1],
  }));
  for (const [key, content] of Object.entries(SHARE)) expect(metas.filter((m) => m.key === key), key).toEqual([{ key, content }]);
  expect(metas.filter((m) => /^(og|twitter):/.test(m.key ?? "")).length).toBe(Object.keys(SHARE).length);
});

test("the card image ships as it is, and stays out of the offline shell", () => {
  expect(readFileSync("dist/og.png").equals(readFileSync("public/og.png"))).toBe(true);
  const worker = readFileSync("dist/sw.js", "utf8");
  const shell = JSON.parse(JSON.parse(worker.match(/JSON\.parse\(("\[(?:[^"\\]|\\.)*\]")\)/)[1]));
  expect(shell).toContain("/icon-192.png");
  expect(shell).not.toContain("/og.png");
});
