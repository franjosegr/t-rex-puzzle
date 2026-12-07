import { useEffect, useRef, useState } from 'preact/hooks';
import {
  FRAME_ASPECT,
  clampView,
  initialView,
  zoomAt,
  type CropView,
  type FrameShape,
} from '../../core/crop';
import { T } from '../../texts';
import { saveUserImage } from '../../storage/images';
import { Btn, Toast, TopBar } from '../components/common';
import { exportCrop, type DecodedImage } from '../image-utils';

const SHAPES: { id: FrameShape; icon: string }[] = [
  { id: 'portrait', icon: '▯' },
  { id: 'square', icon: '◻' },
  { id: 'landscape', icon: '▭' },
];

export function ImageAdjust({
  image,
  onCancel,
  onSaved,
}: {
  image: DecodedImage;
  onCancel: () => void;
  onSaved: (id: string) => void;
}) {
  const [shape, setShape] = useState<FrameShape>(() => {
    const a = image.width / image.height;
    return a > 1.15 ? 'landscape' : a < 0.87 ? 'portrait' : 'square';
  });
  const [frame, setFrame] = useState({ w: 0, h: 0 });
  const [view, setView] = useState<CropView | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());

  useEffect(() => () => image.close(), [image]);

  // Tamaño del marco: lo más grande posible dentro de la zona, con la proporción elegida.
  useEffect(() => {
    const el = areaRef.current!;
    const fit = () => {
      const aw = el.clientWidth - 24;
      const ah = el.clientHeight - 24;
      const a = FRAME_ASPECT[shape];
      let w = aw;
      let h = w / a;
      if (h > ah) {
        h = ah;
        w = h * a;
      }
      setFrame({ w: Math.floor(w), h: Math.floor(h) });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [shape]);

  useEffect(() => {
    if (frame.w > 0) setView(initialView(image.width, image.height, frame.w, frame.h));
  }, [frame.w, frame.h, image]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !view) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.width = frame.w * dpr;
    cv.height = frame.h * dpr;
    const g = cv.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingQuality = 'high';
    g.clearRect(0, 0, frame.w, frame.h);
    g.drawImage(image.source, view.x, view.y, image.width * view.scale, image.height * view.scale);
  }, [view, frame]);

  const update = (v: CropView) => setView(clampView(v, image.width, image.height, frame.w, frame.h));

  const local = (e: PointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onDown = (e: PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, local(e));
  };
  const onMove = (e: PointerEvent) => {
    const ps = pointers.current;
    const prev = ps.get(e.pointerId);
    if (!prev || !view) return;
    const cur = local(e);
    if (ps.size === 1) {
      update({ ...view, x: view.x + cur.x - prev.x, y: view.y + cur.y - prev.y });
    } else if (ps.size >= 2) {
      const other = [...ps.entries()].find(([id]) => id !== e.pointerId)![1];
      const d0 = Math.hypot(prev.x - other.x, prev.y - other.y);
      const d1 = Math.hypot(cur.x - other.x, cur.y - other.y);
      const mid0 = { x: (prev.x + other.x) / 2, y: (prev.y + other.y) / 2 };
      const mid1 = { x: (cur.x + other.x) / 2, y: (cur.y + other.y) / 2 };
      const z = zoomAt(view, d0 > 0 ? d1 / d0 : 1, mid0.x, mid0.y);
      update({ ...z, x: z.x + mid1.x - mid0.x, y: z.y + mid1.y - mid0.y });
    }
    ps.set(e.pointerId, cur);
  };
  const onUp = (e: PointerEvent) => pointers.current.delete(e.pointerId);
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    if (!view) return;
    const p = local(e as unknown as PointerEvent);
    update(zoomAt(view, e.deltaY < 0 ? 1.1 : 1 / 1.1, p.x, p.y));
  };

  const save = async () => {
    if (!view || saving) return;
    setSaving(true);
    try {
      const out = await exportCrop(image, view, frame.w, frame.h);
      const stored = await saveUserImage(out);
      onSaved(stored.id);
    } catch {
      setError(T.invalidImage);
      setSaving(false);
    }
  };

  return (
    <main class="screen">
      <TopBar title={T.adjustTitle} onBack={onCancel} />
      <div class="frame-shapes">
        {SHAPES.map((s) => (
          <Btn
            key={s.id}
            variant={shape === s.id ? 'primary' : 'secondary'}
            icon={s.icon}
            label={T.frames[s.id]}
            onClick={() => setShape(s.id)}
          />
        ))}
      </div>
      <div class="adjust-area" ref={areaRef}>
        <canvas
          ref={canvasRef}
          class="adjust-canvas"
          style={{ width: `${frame.w}px`, height: `${frame.h}px` }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onWheel={onWheel}
        />
      </div>
      <div class="bottom-actions">
        <Btn icon="✖️" variant="secondary" label={T.cancel} onClick={onCancel} />
        <Btn
          icon="✅"
          variant="big"
          label={saving ? T.saving : T.useImage}
          disabled={saving}
          onClick={save}
        />
      </div>
      {error && <Toast text={error} onDone={() => setError(null)} />}
    </main>
  );
}
