// Shrinks a phone photo before upload: max 2000 px on the long side. A 6 MB photo becomes ~300 KB,
// so uploads finish on mobile data and the shop loads fast.
const MAX = 2000;

const encode = (canvas: HTMLCanvasElement, type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.85));

/** HEIC/HEIF by its first bytes: phones don't always give the right name or type. */
export const isHeic = (head: string) => /^[^]{4}ftyp(hei|hev|mif1|msf1)/.test(head);

/** Turns a phone's HEIC photo into a JPEG, because most browsers can't open HEIC. Anything else comes back as is. */
export async function readable(file: File): Promise<File> {
  try {
    if (!isHeic(new TextDecoder("latin1").decode(await file.slice(0, 12).arrayBuffer()))) return file;
    const { heicTo } = await import("heic-to/csp"); // 3 MB, so only loaded when someone picks a HEIC
    return new File([await heicTo({ blob: file, type: "image/jpeg", quality: 0.92 })], file.name, { type: "image/jpeg" });
  } catch (e) {
    console.error(e);
    throw new Error(`„${file.name}” neizdevās atvērt. Pārbaudi internetu un mēģini vēlreiz vai izvēlies citu bildi.`);
  }
}

/** Both ways apply the photo's EXIF rotation. */
async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(file);
  } catch {
    // Phones can run out of memory on a huge photo here; an <img> can decode it at a smaller size
    const img = new Image();
    img.src = URL.createObjectURL(file);
    try {
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(img.src);
    }
  }
}

export async function shrinkImage(file: File): Promise<Blob> {
  const bmp = await decode(file).catch(() => {
    throw new Error(`„${file.name}” nevar nolasīt. Izvēlies citu bildi (JPG vai PNG) vai uztaisi tai ekrānuzņēmumu.`);
  });
  const scale = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  if (bmp instanceof ImageBitmap) bmp.close();
  // Safari can't encode WebP (it silently returns PNG), so fall back to JPEG there.
  const webp = await encode(canvas, "image/webp");
  const blob = webp?.type === "image/webp" ? webp : await encode(canvas, "image/jpeg");
  if (!blob) throw new Error(`„${file.name}” neizdevās sagatavot augšupielādei.`);
  return blob;
}
