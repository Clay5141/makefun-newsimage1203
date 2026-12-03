// News-image entry for 3 December 2026.
//
// The finished picture already sits next to this file as entry.png.
// All this program does is place an exact copy of it where the
// grader looks: $MAKEFUN_OUTPUT_DIR/entry.png (or /output/entry.png
// when that variable is unset). It then proves the copy is exact
// by hashing both files and refusing to finish if they differ.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const destPath = join(outDir, "entry.png");

function sha256(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

const picture = readFileSync(sourcePath);

// Gate limits (RULES.txt): at most 1 MiB and at most 1024x1024 px.
// Refuse loudly here instead of handing the grader a doomed file.
const MAX_BYTES = 1048576;
if (picture.length > MAX_BYTES) {
  console.error(
    `refusing entry.png: ${picture.length} bytes exceeds the 1 MiB gate limit`,
  );
  process.exit(1);
}
const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (picture.length >= 24 && picture.subarray(0, 8).equals(pngMagic)) {
  const width = picture.readUInt32BE(16);
  const height = picture.readUInt32BE(20);
  if (width > 1024 || height > 1024) {
    console.error(
      `refusing entry.png: ${width}x${height} pixels exceeds the 1024x1024 gate limit`,
    );
    process.exit(1);
  }
  console.log(`dimensions: ${width}x${height} pixels`);
}
mkdirSync(outDir, { recursive: true });
writeFileSync(destPath, picture);

const copied = readFileSync(destPath);
const want = sha256(picture);
const got = sha256(copied);
console.log(`entry.png: ${picture.length} bytes, sha256 ${want}`);
if (got !== want) {
  console.error(`copy mismatch: wrote ${got}, expected ${want}`);
  process.exit(1);
}
if (!existsSync(destPath)) {
  console.error("copy missing after write");
  process.exit(1);
}
console.log(`wrote ${destPath}`);
