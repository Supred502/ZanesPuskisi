import { test } from "node:test";
import assert from "node:assert/strict";
import { toProduct } from "./catalog.ts";
import { PHOTOS, TEXTS, heroProducts, replaceHero, sharePhoto, toContent } from "./content.ts";

test("toContent falls back to defaults for missing, blank and foreign values", () => {
  assert.equal(toContent(undefined).texts.quote, TEXTS.quote.text);
  const ok = "https://firebasestorage.googleapis.com/v0/b/zanes-puskisi-web.firebasestorage.app/o/x.webp";
  const c = toContent({ texts: { quote: "  ", heroGold: "prieka", story: 5 }, photos: { workshop: "https://evil.example/x.jpg", portrait: ok } });
  assert.equal(c.texts.quote, TEXTS.quote.text);
  assert.equal(c.texts.heroGold, "prieka");
  assert.equal(c.texts.story, TEXTS.story.text);
  assert.equal(c.photos.workshop, PHOTOS.workshop.src);
  assert.equal(c.photos.portrait, ok);
});

test("heroProducts keeps the chosen order and fills gaps", () => {
  const p = (id: string, img = true) => toProduct(id, { name: id, available: false, images: img ? ["u"] : [] });
  const all = [p("a"), p("b"), p("c", false), p("d"), p("e")];
  assert.deepEqual(heroProducts(all, ["e", "d", "a"]).map((x) => x.id), ["e", "d", "a"]);
  assert.deepEqual(heroProducts(all, ["e", "gone", "c"]).map((x) => x.id), ["e", "a", "b"]);
});

test("replaceHero replaces, or swaps when already picked", () => {
  assert.deepEqual(replaceHero(["a", "b", "c"], "b", "x"), ["a", "x", "c"]);
  assert.deepEqual(replaceHero(["a", "b", "c"], "a", "c"), ["c", "b", "a"]);
});

test("sharePhoto follows the workshop photo until it has its own", () => {
  const url = (n: string) => `https://firebasestorage.googleapis.com/v0/b/zanes-puskisi-web.firebasestorage.app/o/${n}.webp`;
  assert.equal(sharePhoto(toContent(undefined).photos), PHOTOS.workshop.src);
  assert.equal(sharePhoto(toContent({ photos: { workshop: url("w") } }).photos), url("w"));
  assert.equal(sharePhoto(toContent({ photos: { workshop: url("w"), share: url("s") } }).photos), url("s"));
});
