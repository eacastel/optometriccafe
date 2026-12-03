import sharp from "sharp";
import { writeFile } from "node:fs/promises";

// Reuse the exact orange O from the supplied header logo; no redrawn brand artwork.
const png = await sharp("public/images/original_optometric_cafe_logo.png")
  .extract({ left: 10, top: 9, width: 152, height: 152 })
  .resize(48, 48).png().toBuffer();
const ico = Buffer.alloc(22 + png.length);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(1, 4);
ico[6] = ico[7] = 48;
ico.writeUInt16LE(1, 10);
ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(png.length, 14);
ico.writeUInt32LE(22, 18);
png.copy(ico, 22);
await writeFile("public/favicon.ico", ico);
console.log(`Created source-logo favicon (${ico.length} bytes).`);
