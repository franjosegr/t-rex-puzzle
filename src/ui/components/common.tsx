import type { ButtonHTMLAttributes, ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { T } from '../../texts';
import { playSound } from '../sound';

type BtnProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'label'> & {
  icon?: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'big';
  label?: ComponentChildren;
  disabled?: boolean;
};

/** Botón grande con icono y texto corto. */
export function Btn({
  icon,
  label,
  variant = 'secondary',
  class: cls,
  onClick,
  children,
  ...rest
}: BtnProps) {
  return (
    <button
      type="button"
      class={`btn btn-${variant} ${cls ?? ''}`}
      onClick={(e) => {
        playSound('tap');
        onClick?.(e);
      }}
      {...rest}
    >
      {icon && (
        <span class="btn-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {label && <span class="btn-label">{label}</span>}
      {children}
    </button>
  );
}

export function TopBar({
  title,
  onBack,
  right,
}: {
  title: string;
  onBack?: () => void;
  right?: ComponentChildren;
}) {
  return (
    <header class="topbar">
      {onBack ? (
        <Btn icon="⬅️" variant="ghost" class="round" aria-label={T.back} onClick={onBack} />
      ) : (
        <span class="topbar-spacer" />
      )}
      <h1>{title}</h1>
      {right ?? <span class="topbar-spacer" />}
    </header>
  );
}

export function Dialog({ children }: { children: ComponentChildren }) {
  return (
    <div class="overlay" role="dialog" aria-modal="true">
      <div class="dialog">{children}</div>
    </div>
  );
}

export function ConfirmDialog(props: {
  text: string;
  icon?: string;
  yes: string;
  no: string;
  yesVariant?: 'primary' | 'danger';
  onYes: () => void;
  onNo: () => void;
}) {
  return (
    <Dialog>
      {props.icon && <div class="dialog-icon">{props.icon}</div>}
      <p class="dialog-text">{props.text}</p>
      <div class="dialog-actions">
        <Btn variant="primary" icon="👍" label={props.no} onClick={props.onNo} />
        <Btn variant={props.yesVariant ?? 'danger'} label={props.yes} onClick={props.onYes} />
      </div>
    </Dialog>
  );
}

/** Botón que solo se activa manteniéndolo pulsado `ms` milisegundos (acciones para adultos). */
export function HoldButton({
  label,
  hint,
  ms = 3000,
  onDone,
}: {
  label: string;
  hint: string;
  ms?: number;
  onDone: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const timer = useRef<number>(0);
  const start = useRef(0);
  const stop = () => {
    cancelAnimationFrame(timer.current);
    setProgress(0);
  };
  const tick = () => {
    const p = Math.min(1, (performance.now() - start.current) / ms);
    setProgress(p);
    if (p >= 1) {
      stop();
      onDone();
    } else timer.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(timer.current), []);
  return (
    <button
      type="button"
      class="btn btn-danger hold"
      onPointerDown={(e) => {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        start.current = performance.now();
        timer.current = requestAnimationFrame(tick);
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      <span class="hold-fill" style={{ width: `${progress * 100}%` }} />
      <span class="btn-icon">🗑️</span>
      <span class="btn-label">
        {label}
        <small>{hint}</small>
      </span>
    </button>
  );
}

export function Toast({ text, onDone }: { text: string; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2600);
    return () => clearTimeout(t);
  }, [text]);
  return <div class="toast">{text}</div>;
}

/** Detecta toque corto y pulsación larga en un elemento que puede estar dentro de una zona con scroll. */
export function useLongPress(onTap: () => void, onLong: (() => void) | undefined, ms = 650) {
  const state = useRef<{ t: number; x: number; y: number; fired: boolean; active: boolean }>({
    t: 0,
    x: 0,
    y: 0,
    fired: false,
    active: false,
  });
  const clear = () => {
    clearTimeout(state.current.t);
    state.current.active = false;
  };
  return {
    onPointerDown: (e: PointerEvent) => {
      const s = state.current;
      s.x = e.clientX;
      s.y = e.clientY;
      s.fired = false;
      s.active = true;
      if (onLong)
        s.t = window.setTimeout(() => {
          s.fired = true;
          s.active = false;
          onLong();
        }, ms);
    },
    onPointerMove: (e: PointerEvent) => {
      const s = state.current;
      if (s.active && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 12) clear();
    },
    onPointerUp: () => {
      const s = state.current;
      const wasActive = s.active;
      clear();
      if (wasActive && !s.fired) onTap();
    },
    onPointerCancel: clear,
    onPointerLeave: clear,
  };
}
