import { useEffect, useRef } from 'preact/hooks';

const COLORS = ['#ff6fa3', '#ffd23b', '#5ab0f0', '#7bd35a', '#9b7be0', '#ff8f5a'];

/** Lluvia de confeti en canvas durante unos segundos. */
export function Confetti({ duration = 4500 }: { duration?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    cv.width = w * dpr;
    cv.height = h * dpr;
    const g = cv.getContext('2d')!;
    g.scale(dpr, dpr);
    const parts = Array.from({ length: 160 }, () => ({
      x: Math.random() * w,
      y: -20 - Math.random() * h * 0.6,
      vx: (Math.random() - 0.5) * 2.5,
      vy: 2 + Math.random() * 3.5,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      s: 6 + Math.random() * 8,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));
    const t0 = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      g.clearRect(0, 0, w, h);
      const fade = Math.max(0, 1 - Math.max(0, now - t0 - duration + 1000) / 1000);
      g.globalAlpha = fade;
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        p.vx += Math.sin(now / 300 + p.s) * 0.03;
        if (p.y > h + 20 && now - t0 < duration - 1200) p.y = -20;
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.r);
        g.fillStyle = p.c;
        g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        g.restore();
      }
      if (now - t0 < duration) raf = requestAnimationFrame(frame);
      else g.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} class="confetti" aria-hidden="true" />;
}
