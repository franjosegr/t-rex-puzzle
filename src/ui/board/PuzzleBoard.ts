import {
  clampToRect,
  computeLayout,
  contains,
  hitTest,
  regionOf,
  shouldSnap,
  targetCenter,
  traySlots,
  type BoardLayout,
  type HitItem,
  type Rect,
} from '../../core/geometry';
import { isComplete, placePiece, puzzleEdges, type LoosePos, type PuzzleState } from '../../core/puzzle';
import { piecePath, type PathOp, type PieceEdges } from '../../core/shapes';

export interface BoardCallbacks {
  onPick(): void;
  onPlaced(state: PuzzleState, id: number): void;
  onMoved(state: PuzzleState): void;
  onComplete(state: PuzzleState): void;
}

interface Drag {
  id: number;
  pointerId: number;
  offX: number;
  offY: number;
  x: number;
  y: number;
}

interface Anim {
  id: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  start: number;
  dur: number;
}

const COLORS = {
  boardRegion: '#fff6e0',
  tray: '#ffe3a3',
  trayBorder: '#f2c66b',
  board: '#ffffff',
  slotStroke: 'rgba(120, 90, 40, 0.22)',
  hint: '#ffcf1f',
};

function toPath2D(ops: PathOp[], dx = 0, dy = 0): Path2D {
  const p = new Path2D();
  for (const o of ops) {
    if (o.op === 'M') p.moveTo(o.x + dx, o.y + dy);
    else if (o.op === 'L') p.lineTo(o.x + dx, o.y + dy);
    else p.bezierCurveTo(o.x1 + dx, o.y1 + dy, o.x2 + dx, o.y2 + dy, o.x + dx, o.y + dy);
  }
  p.closePath();
  return p;
}

function roundRect(g: CanvasRenderingContext2D, r: Rect, radius: number) {
  g.beginPath();
  g.roundRect(r.x, r.y, r.w, r.h, radius);
}

/**
 * Tablero del puzzle dibujado en un único canvas.
 * Las piezas se pre-renderizan una vez por tamaño; las piezas colocadas se "hornean" en una capa de fondo.
 */
export class PuzzleBoard {
  private readonly g: CanvasRenderingContext2D;
  private dpr = 1;
  private w = 0;
  private h = 0;
  private layout!: BoardLayout;
  private readonly edges: PieceEdges[];
  private pathOps: PathOp[][] = [];
  private sprites: HTMLCanvasElement[] = [];
  private bg = document.createElement('canvas');
  private drag: Drag | null = null;
  private anim: Anim | null = null;
  private hintState: { id: number; until: number } | null = null;
  private raf = 0;
  private readonly ro: ResizeObserver;
  private destroyed = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly image: CanvasImageSource,
    private state: PuzzleState,
    private guide: boolean,
    private readonly cb: BoardCallbacks,
  ) {
    this.g = canvas.getContext('2d')!;
    this.edges = puzzleEdges(state);
    canvas.addEventListener('pointerdown', this.onDown);
    canvas.addEventListener('pointermove', this.onMove);
    canvas.addEventListener('pointerup', this.onUp);
    canvas.addEventListener('pointercancel', this.onUp);
    canvas.addEventListener('lostpointercapture', this.onUp);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas.parentElement ?? canvas);
    this.resize();
  }

  destroy(): void {
    this.destroyed = true;
    this.ro.disconnect();
    cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener('pointerdown', this.onDown);
    this.canvas.removeEventListener('pointermove', this.onMove);
    this.canvas.removeEventListener('pointerup', this.onUp);
    this.canvas.removeEventListener('pointercancel', this.onUp);
    this.canvas.removeEventListener('lostpointercapture', this.onUp);
  }

  getState(): PuzzleState {
    // Si hay una pieza en el aire, se guarda donde está ahora.
    if (this.drag) return this.withLoose(this.drag.id, this.dropPos(this.drag.x, this.drag.y));
    return this.state;
  }

  /** Solo para pruebas automáticas: posición actual y destino de cada pieza suelta (px CSS del canvas). */
  debugPieces(): { id: number; x: number; y: number; tx: number; ty: number }[] {
    const { cols } = this.state.grid;
    return this.state.order.map((id) => {
      const p = this.piecePos(id);
      const t = targetCenter(this.layout, Math.floor(id / cols), id % cols);
      return { id, x: p.x, y: p.y, tx: t.x, ty: t.y };
    });
  }

  setGuide(on: boolean): void {
    this.guide = on;
    this.bake();
    this.requestRender();
  }

  /** Señala una pieza suelta y su hueco correcto durante unos segundos. Devuelve false si no hay piezas. */
  hint(): boolean {
    const candidates = this.state.order.filter((id) => id !== this.drag?.id && id !== this.anim?.id);
    if (!candidates.length) return false;
    const id = candidates[candidates.length - 1];
    this.hintState = { id, until: performance.now() + 2800 };
    this.requestRender();
    return true;
  }

  // ---------- Disposición y pre-renderizado ----------

  private resize(): void {
    if (this.destroyed) return;
    const parent = this.canvas.parentElement ?? this.canvas;
    const w = Math.max(1, parent.clientWidth);
    const h = Math.max(1, parent.clientHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 3);
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    const { rows, cols } = this.state.grid;
    const prev = this.layout;
    this.layout = computeLayout(w, h, this.state.config.aspect, rows, cols, this.state.order.length);
    if (prev && prev.portrait !== this.layout.portrait) {
      // Al girar, la bandeja cambia de forma: se reordenan las piezas que estaban en ella.
      const loose = { ...this.state.loose };
      for (const id of this.state.order) if (loose[id].area === 'tray') loose[id] = { area: 'tray' };
      this.state = { ...this.state, loose };
    }
    this.assignTraySlots();
    this.buildSprites();
    this.bake();
    this.requestRender();
  }

  /** Coloca en la bandeja las piezas que aún no tienen posición (inicio de la partida). */
  private assignTraySlots(): void {
    const pending = this.state.order.filter((id) => this.state.loose[id]?.u === undefined);
    if (!pending.length) return;
    const L = this.layout;
    const boxW = L.pieceW + L.pad * 2;
    const boxH = L.pieceH + L.pad * 2;
    const slots = traySlots(L.trayRegion, boxW, boxH, this.state.order.length);
    const loose = { ...this.state.loose };
    const tr = L.trayRegion;
    this.state.order.forEach((id, i) => {
      if (loose[id]?.u !== undefined) return;
      const jitter = Math.min(boxW, boxH) * L.trayScale * 0.12;
      const s = slots[i];
      loose[id] = {
        area: 'tray',
        u: (s.x + (Math.random() - 0.5) * jitter - tr.x) / tr.w,
        v: (s.y + (Math.random() - 0.5) * jitter - tr.y) / tr.h,
      };
    });
    this.state = { ...this.state, loose };
  }

  private buildSprites(): void {
    const L = this.layout;
    const { cols } = this.state.grid;
    const dpr = this.dpr;
    // La imagen se rasteriza una vez al tamaño del tablero y de ahí se recortan las piezas.
    const raster = document.createElement('canvas');
    raster.width = Math.max(1, Math.round(L.board.w * dpr));
    raster.height = Math.max(1, Math.round(L.board.h * dpr));
    const rg = raster.getContext('2d')!;
    rg.imageSmoothingQuality = 'high';
    rg.drawImage(this.image, 0, 0, raster.width, raster.height);

    const sw = L.pieceW + L.pad * 2;
    const sh = L.pieceH + L.pad * 2;
    this.pathOps = this.edges.map((e) => piecePath(e, L.pieceW, L.pieceH));
    this.sprites = this.pathOps.map((ops, i) => {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(sw * dpr);
      cv.height = Math.ceil(sh * dpr);
      const g = cv.getContext('2d')!;
      g.scale(dpr, dpr);
      const path = toPath2D(ops, L.pad, L.pad);
      g.save();
      g.clip(path);
      g.drawImage(raster, L.pad - c * L.pieceW, L.pad - r * L.pieceH, L.board.w, L.board.h);
      g.restore();
      g.lineJoin = 'round';
      g.strokeStyle = 'rgba(255,255,255,0.75)';
      g.lineWidth = 2;
      g.stroke(path);
      g.strokeStyle = 'rgba(60,40,20,0.35)';
      g.lineWidth = 1;
      g.stroke(path);
      return cv;
    });
  }

  /** Capa de fondo: zonas, tablero, huecos, imagen guía y piezas ya colocadas. */
  private bake(): void {
    const L = this.layout;
    if (!L) return;
    const dpr = this.dpr;
    this.bg.width = this.canvas.width;
    this.bg.height = this.canvas.height;
    const g = this.bg.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = COLORS.boardRegion;
    g.fillRect(0, 0, this.w, this.h);

    const tr = L.trayRegion;
    const inset = 6;
    g.fillStyle = COLORS.tray;
    roundRect(g, { x: tr.x + inset, y: tr.y + inset, w: tr.w - inset * 2, h: tr.h - inset * 2 }, 18);
    g.fill();
    g.strokeStyle = COLORS.trayBorder;
    g.lineWidth = 3;
    g.stroke();

    const b = L.board;
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.18)';
    g.shadowBlur = 12;
    g.shadowOffsetY = 3;
    g.fillStyle = COLORS.board;
    g.fillRect(b.x, b.y, b.w, b.h);
    g.restore();

    if (this.guide) {
      g.save();
      g.globalAlpha = 0.3;
      g.drawImage(this.image, b.x, b.y, b.w, b.h);
      g.restore();
    }

    const { cols } = this.state.grid;
    g.strokeStyle = COLORS.slotStroke;
    g.lineWidth = 1.5;
    g.setLineDash([5, 4]);
    this.pathOps.forEach((ops, i) => {
      if (this.state.placed[i]) return;
      const r = Math.floor(i / cols);
      const c = i % cols;
      g.stroke(toPath2D(ops, b.x + c * L.pieceW, b.y + r * L.pieceH));
    });
    g.setLineDash([]);

    const sw = L.pieceW + L.pad * 2;
    const sh = L.pieceH + L.pad * 2;
    this.state.placed.forEach((placed, i) => {
      if (!placed) return;
      const r = Math.floor(i / cols);
      const c = i % cols;
      g.drawImage(this.sprites[i], b.x + c * L.pieceW - L.pad, b.y + r * L.pieceH - L.pad, sw, sh);
    });
    g.strokeStyle = 'rgba(120,90,40,0.5)';
    g.lineWidth = 2;
    g.strokeRect(b.x, b.y, b.w, b.h);
  }

  // ---------- Dibujo ----------

  private requestRender(): void {
    if (this.raf || this.destroyed) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      this.render();
    });
  }

  private piecePos(id: number): { x: number; y: number; s: number } {
    const p = this.state.loose[id];
    const r = regionOf(this.layout, p.area);
    return {
      x: r.x + (p.u ?? 0.5) * r.w,
      y: r.y + (p.v ?? 0.5) * r.h,
      s: p.area === 'tray' ? this.layout.trayScale : 1,
    };
  }

  private drawSprite(g: CanvasRenderingContext2D, id: number, x: number, y: number, s: number) {
    const L = this.layout;
    const sw = (L.pieceW + L.pad * 2) * s;
    const sh = (L.pieceH + L.pad * 2) * s;
    g.drawImage(this.sprites[id], x - sw / 2, y - sh / 2, sw, sh);
  }

  private render(): void {
    const g = this.g;
    const L = this.layout;
    const now = performance.now();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(this.bg, 0, 0);
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    let animating = false;
    const hint =
      this.hintState && this.hintState.until > now && this.state.loose[this.hintState.id]
        ? this.hintState
        : null;
    if (!hint) this.hintState = null;
    const pulse = 0.5 + 0.5 * Math.sin(now / 160);

    if (hint) {
      animating = true;
      const { cols } = this.state.grid;
      const r = Math.floor(hint.id / cols);
      const c = hint.id % cols;
      const path = toPath2D(this.pathOps[hint.id], L.board.x + c * L.pieceW, L.board.y + r * L.pieceH);
      g.save();
      g.fillStyle = `rgba(255, 215, 40, ${0.25 + 0.35 * pulse})`;
      g.fill(path);
      g.strokeStyle = COLORS.hint;
      g.lineWidth = 4;
      g.stroke(path);
      g.restore();
    }

    for (const id of this.state.order) {
      if (id === this.drag?.id || id === this.anim?.id) continue;
      const p = this.piecePos(id);
      if (hint && hint.id === id) {
        g.save();
        g.shadowColor = COLORS.hint;
        g.shadowBlur = 10 + 20 * pulse;
        this.drawSprite(g, id, p.x, p.y, p.s * (1 + 0.08 * pulse));
        g.restore();
      } else {
        this.drawSprite(g, id, p.x, p.y, p.s);
      }
    }

    if (this.anim) {
      animating = true;
      const a = this.anim;
      const t = Math.min(1, (now - a.start) / a.dur);
      const e = 1 - Math.pow(1 - t, 3);
      this.drawSprite(
        g,
        a.id,
        a.fromX + (a.toX - a.fromX) * e,
        a.fromY + (a.toY - a.fromY) * e,
        1 + 0.06 * (1 - e),
      );
      if (t >= 1) this.finishAnim();
    }

    if (this.drag) {
      g.save();
      g.shadowColor = 'rgba(0,0,0,0.35)';
      g.shadowBlur = 16;
      g.shadowOffsetY = 8;
      this.drawSprite(g, this.drag.id, this.drag.x, this.drag.y, 1.06);
      g.restore();
    }

    if (animating) this.requestRender();
  }

  // ---------- Interacción ----------

  private point(e: PointerEvent) {
    const r = this.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  private hitItems(): HitItem[] {
    const L = this.layout;
    return this.state.order
      .filter((id) => id !== this.anim?.id)
      .map((id) => {
        const p = this.piecePos(id);
        const w = (L.pieceW + L.pad * 2) * p.s;
        const h = (L.pieceH + L.pad * 2) * p.s;
        return { id, rect: { x: p.x - w / 2, y: p.y - h / 2, w, h } };
      });
  }

  private onDown = (e: PointerEvent) => {
    e.preventDefault();
    if (this.drag) return; // Solo un dedo a la vez.
    if (this.anim) this.finishAnim();
    const pt = this.point(e);
    const id = hitTest(this.hitItems(), pt.x, pt.y, 10);
    if (id === null) return;
    const p = this.piecePos(id);
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // Algunos navegadores lanzan si el puntero ya no existe.
    }
    // La pieza pasa a tamaño real manteniendo bajo el dedo el mismo punto de la pieza.
    const offX = (pt.x - p.x) / p.s;
    const offY = (pt.y - p.y) / p.s;
    this.drag = { id, pointerId: e.pointerId, offX, offY, x: pt.x - offX, y: pt.y - offY };
    this.state = { ...this.state, order: [...this.state.order.filter((x) => x !== id), id] };
    if (this.hintState?.id === id) this.hintState = { ...this.hintState, until: performance.now() + 1500 };
    this.cb.onPick();
    this.requestRender();
  };

  private onMove = (e: PointerEvent) => {
    if (!this.drag || e.pointerId !== this.drag.pointerId) return;
    e.preventDefault();
    const pt = this.point(e);
    this.drag.x = Math.min(this.w, Math.max(0, pt.x)) - this.drag.offX;
    this.drag.y = Math.min(this.h, Math.max(0, pt.y)) - this.drag.offY;
    this.requestRender();
  };

  private onUp = (e: PointerEvent) => {
    if (!this.drag || e.pointerId !== this.drag.pointerId) return;
    const d = this.drag;
    this.drag = null;
    const { cols } = this.state.grid;
    const target = targetCenter(this.layout, Math.floor(d.id / cols), d.id % cols);
    if (shouldSnap(d.x, d.y, target, this.layout.pieceW, this.layout.pieceH)) {
      this.anim = {
        id: d.id,
        fromX: d.x,
        fromY: d.y,
        toX: target.x,
        toY: target.y,
        start: performance.now(),
        dur: 160,
      };
    } else {
      this.state = this.withLoose(d.id, this.dropPos(d.x, d.y));
      this.cb.onMoved(this.state);
    }
    this.requestRender();
  };

  /** Zona y posición normalizada donde queda una pieza soltada en (x, y). */
  private dropPos(x: number, y: number): LoosePos {
    const L = this.layout;
    const area = contains(L.boardRegion, x, y) ? 'board' : 'tray';
    const region = regionOf(L, area);
    const s = area === 'tray' ? L.trayScale : 1;
    const hw = Math.min(((L.pieceW + L.pad * 2) * s) / 2, region.w / 2);
    const hh = Math.min(((L.pieceH + L.pad * 2) * s) / 2, region.h / 2);
    const inner = { x: region.x + hw, y: region.y + hh, w: region.w - hw * 2, h: region.h - hh * 2 };
    const p = clampToRect(inner, x, y);
    return { area, u: (p.x - region.x) / region.w, v: (p.y - region.y) / region.h };
  }

  private withLoose(id: number, pos: LoosePos): PuzzleState {
    return { ...this.state, loose: { ...this.state.loose, [id]: pos } };
  }

  private finishAnim(): void {
    const a = this.anim;
    if (!a) return;
    this.anim = null;
    if (this.hintState?.id === a.id) this.hintState = null;
    this.state = placePiece(this.state, a.id);
    this.bake();
    this.requestRender();
    this.cb.onPlaced(this.state, a.id);
    if (isComplete(this.state)) this.cb.onComplete(this.state);
  }
}
