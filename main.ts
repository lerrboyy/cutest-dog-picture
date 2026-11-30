// Cutest Dog Picture Showdown — entry program.
//
// The picture itself (dog.png, generated fresh for this bounty) lives next to
// this file in the repo. This program's only job is to deliver those exact
// bytes to /output/entry.png, after proving they are a whole, valid PNG that
// fits the bounty gate (at most 1 MiB, at most 1024x1024). It never edits the
// picture: the bytes written are the bytes in the repo, verified by sha256.

import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const MAX_DIM = 1024;
const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

function sha256Hex(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

// CRC-32 (IEEE) over the chunk type + data, checked against the stored CRC
// of every chunk, so a truncated or corrupted PNG cannot slip through.
// The table is built once, lazily, and kept in a module-level slot.
let crcTable: Uint32Array | null = null;

function getCrcTable(): Uint32Array {
  if (crcTable) return crcTable;
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  crcTable = table;
  return table;
}

function crc32(bytes: Buffer): number {
  const table = getCrcTable();
  let crc = 0xffffffff;
  for (const b of bytes) crc = table[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function parsePng(bytes: Buffer): { width: number; height: number } {
  if (bytes.length < 8 || !bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("dog.png is not a PNG (bad signature)");
  }
  let offset = 8;
  let sawIhdr = false;
  let sawIend = false;
  let width = 0;
  let height = 0;
  while (offset + 8 <= bytes.length) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString("ascii", offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > bytes.length) {
      throw new Error(`PNG chunk ${type} is truncated`);
    }
    const storedCrc = bytes.readUInt32BE(dataEnd);
    const actualCrc = crc32(bytes.subarray(offset + 4, dataEnd));
    if (storedCrc !== actualCrc) {
      throw new Error(`PNG chunk ${type} fails its CRC check`);
    }
    if (type === "IHDR") {
      if (length !== 13) throw new Error("IHDR chunk has the wrong length");
      width = bytes.readUInt32BE(dataStart);
      height = bytes.readUInt32BE(dataStart + 4);
      sawIhdr = true;
    }
    if (type === "IEND") {
      sawIend = true;
      break;
    }
    offset = dataEnd + 4;
  }
  if (!sawIhdr) throw new Error("PNG has no IHDR chunk");
  if (!sawIend) throw new Error("PNG has no IEND chunk (truncated file)");
  return { width, height };
}

function findSourceImage(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    join(here, "dog.png"),
    resolve("dog.png"),
    resolve(process.cwd(), "dog.png"),
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  throw new Error(
    "dog.png not found next to main.ts or in the working directory",
  );
}

function main(): void {
  const sourcePath = findSourceImage();
  const bytes = readFileSync(sourcePath);

  if (bytes.length > MAX_BYTES) {
    throw new Error(
      `entry image is ${bytes.length} bytes, over the 1 MiB gate`,
    );
  }
  const { width, height } = parsePng(bytes);
  if (width > MAX_DIM || height > MAX_DIM) {
    throw new Error(
      `entry image is ${width}x${height}, over the 1024x1024 gate`,
    );
  }

  const outDir = process.env.OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  // Clear only the OUTPUT DIRECTORY'S CONTENTS, never the directory itself:
  // /output is a mount point in the grader and removing it fails the run.
  for (const entry of readdirSync(outDir)) {
    rmSync(join(outDir, entry), { recursive: true, force: true });
  }

  const outPath = join(outDir, "entry.png");
  writeFileSync(outPath, bytes);

  const written = readFileSync(outPath);
  if (!written.equals(bytes)) {
    throw new Error("written entry.png does not match the source bytes");
  }
  // Re-parse the file that actually landed on disk, so the gate is proven
  // against the output itself, not just the in-memory copy.
  const writtenDims = parsePng(written);
  if (writtenDims.width !== width || writtenDims.height !== height) {
    throw new Error("written entry.png dimensions do not match the source");
  }
  console.log(
    `wrote ${outPath}: ${width}x${height}, ${bytes.length} bytes, ` +
      `sha256 ${sha256Hex(bytes)} — gate PASS (<=1048576 bytes, <=1024x1024)`,
  );
}

main();
