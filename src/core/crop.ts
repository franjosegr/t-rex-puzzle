export type FrameShape = 'portrait' | 'square' | 'landscape';

export const FRAME_ASPECT: Record<FrameShape, number> = {
  portrait: 3 / 4,
  square: 1,
  landscape: 4 / 3,
};

export const MAX_IMAGE_SIDE = 2048;
export const THUMB_SIDE = 256;

/** Estado de encuadre: la imagen se dibuja con escala `scale` y su esquina en (x, y) relativo al marco. */
export interface CropView {
  scale: number;
  x: number;
  y: number;
}

/** Escala mínima para que la imagen cubra el marco por completo. */
export function coverScale(imgW: number, imgH: number, frameW: number, frameH: number): number {
  return Math.max(frameW / imgW, frameH / imgH);
}

export function initialView(imgW: number, imgH: number, frameW: number, frameH: number): CropView {
  const scale = coverScale(imgW, imgH, frameW, frameH);
  return { scale, x: (frameW - imgW * scale) / 2, y: (frameH - imgH * scale) / 2 };
}

/** Ajusta la vista para que la imagen siempre cubra el marco (sin huecos) y no se amplíe más de 8×. */
export function clampView(v: CropView, imgW: number, imgH: number, frameW: number, frameH: number): CropView {
  const min = coverScale(imgW, imgH, frameW, frameH);
  const scale = Math.min(Math.max(v.scale, min), min * 8);
  const w = imgW * scale;
  const h = imgH * scale;
  return {
    scale,
    x: Math.min(0, Math.max(frameW - w, v.x)),
    y: Math.min(0, Math.max(frameH - h, v.y)),
  };
}

/** Zoom alrededor de un punto del marco. */
export function zoomAt(v: CropView, factor: number, px: number, py: number): CropView {
  const scale = v.scale * factor;
  return { scale, x: px - (px - v.x) * factor, y: py - (py - v.y) * factor };
}

/** Rectángulo de la imagen original visible en el marco. */
export function sourceRect(v: CropView, frameW: number, frameH: number) {
  return { sx: -v.x / v.scale, sy: -v.y / v.scale, sw: frameW / v.scale, sh: frameH / v.scale };
}

/** Tamaño de salida: el del recorte original, limitado a `maxSide` en el lado mayor. */
export function outputSize(sw: number, sh: number, maxSide = MAX_IMAGE_SIDE): { w: number; h: number } {
  const k = Math.min(1, maxSide / Math.max(sw, sh));
  return { w: Math.max(1, Math.round(sw * k)), h: Math.max(1, Math.round(sh * k)) };
}
