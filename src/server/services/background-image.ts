import sharp from "sharp";
import { backgroundFormats, maxBackgroundBytes } from "@/lib/workspace-background";

export class InvalidBackground extends Error {}

export async function prepareBackground(file: File) {
  if (!file.size || file.size > maxBackgroundBytes) {
    throw new InvalidBackground("Choose an image up to 4 MB.");
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  // Reject other decoders (including SVG) before giving the file to libvips.
  const type = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
    ? "jpeg"
    : bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))
      ? "png"
      : bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP"
        ? "webp" : null;
  if (!type || !backgroundFormats.includes(file.type) || file.type !== "image/" + type) {
    throw new InvalidBackground("Choose a JPEG, PNG or WebP image.");
  }
  try {
    const image = sharp(bytes, { limitInputPixels: 32_000_000, failOn: "warning" });
    const metadata = await image.metadata();
    if (metadata.format !== type || (metadata.pages ?? 1) !== 1) throw Error();
    // Re-encode pixels only. EXIF location and the original filename stay out of storage.
    return await image.rotate().resize(2048, 1440, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#17120f" }).webp({ quality: 83 }).toBuffer();
  } catch {
    throw new InvalidBackground("Use a readable still image up to 32 megapixels.");
  }
}
