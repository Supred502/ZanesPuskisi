import { test } from "node:test";
import assert from "node:assert/strict";
import { isHeic } from "./resize.ts";

test("isHeic recognises phone HEIC files, not JPEG, PNG or AVIF", () => {
  for (const brand of ["heic", "heix", "hevc", "mif1"]) assert.ok(isHeic(`\0\0\0\x18ftyp${brand}`));
  assert.ok(isHeic("\0\0\0\nftypheic")); // the size bytes can be a newline
  for (const head of ["\xff\xd8\xff\xe0\0\x10JFIF\0\x01", "\x89PNG\r\n\x1a\n\0\0\0\r", "\0\0\0\x1cftypavif", ""]) assert.ok(!isHeic(head));
});
