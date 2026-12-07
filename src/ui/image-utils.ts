import { getBuiltin } from '../assets/images';
import { MAX_IMAGE_SIDE, THUMB_SIDE, outputSize, sourceRect, type CropView } from '../core/crop';
import { getUserImage } from '../storage/images';

export interface DecodedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  close(): void;
}

/**
 * Decodifica un fichero de imagen respetando la orientación de la cámara (EXIF).
 * Lanza un error si no es una imagen legible.
 */
export async function decodeImageFile(file: Blob): Promise<DecodedImage> {
  if (file.type && !file.type.startsWith('image/')) throw new Error('No es una imagen');
  if ('createImageBitmap' in window) {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
      if (bmp.width > 0 && bmp.height > 0)
        return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() };
    } catch {
      // Se prueba con <img>.
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImg(url);
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      close: () => URL.revokeObjectURL(url),
    };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}

export function loadImg(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => (img.naturalWidth > 0 ? resolve(img) : reject(new Error('Imagen vacía')));
    img.onerror = () => reject(new Error('Imagen no válida'));
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, quality = 0.88): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No se pudo guardar'))), 'image/jpeg', quality),
  );
}

function renderTo(img: DecodedImage, sx: number, sy: number, sw: number, sh: number, w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(img.source, sx, sy, sw, sh, 0, 0, w, h);
  return c;
}

/** Exporta el recorte elegido (≤ 2048 px) y su miniatura. */
export async function exportCrop(img: DecodedImage, view: CropView, frameW: number, frameH: number) {
  const s = sourceRect(view, frameW, frameH);
  const out = outputSize(s.sw, s.sh, MAX_IMAGE_SIDE);
  const full = renderTo(img, s.sx, s.sy, s.sw, s.sh, out.w, out.h);
  const th = outputSize(out.w, out.h, THUMB_SIDE);
  const thumb = renderTo(
    { source: full, width: out.w, height: out.h, close() {} },
    0,
    0,
    out.w,
    out.h,
    th.w,
    th.h,
  );
  return {
    blob: await canvasToBlob(full),
    thumb: await canvasToBlob(thumb, 0.8),
    width: out.w,
    height: out.h,
  };
}

export interface PuzzleImage {
  img: HTMLImageElement;
  url: string;
  aspect: number;
  dispose(): void;
}

/** Carga la imagen de un puzzle (incluida o propia). */
export async function loadPuzzleImage(imageId: string): Promise<PuzzleImage> {
  const builtin = getBuiltin(imageId);
  if (builtin) {
    const img = await loadImg(builtin.url);
    return { img, url: builtin.url, aspect: builtin.width / builtin.height, dispose() {} };
  }
  const stored = await getUserImage(imageId);
  if (!stored) throw new Error('Imagen no encontrada');
  const url = URL.createObjectURL(stored.blob);
  const img = await loadImg(url);
  return { img, url, aspect: stored.width / stored.height, dispose: () => URL.revokeObjectURL(url) };
}

/** Proporción ancho/alto de una imagen sin cargarla entera. */
export async function imageAspect(imageId: string): Promise<number | null> {
  const builtin = getBuiltin(imageId);
  if (builtin) return builtin.width / builtin.height;
  const stored = await getUserImage(imageId);
  return stored ? stored.width / stored.height : null;
}
