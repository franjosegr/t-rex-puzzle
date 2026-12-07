import { useEffect, useRef, useState } from 'preact/hooks';
import { placedCount, type PuzzleState } from '../../core/puzzle';
import { formatDuration, type Medal } from '../../core/stats';
import { T } from '../../texts';
import type { SavedSession } from '../../storage/db';
import { clearSession, saveSession } from '../../storage/session';
import { recordEvent } from '../../storage/stats-repo';
import { PuzzleBoard } from '../board/PuzzleBoard';
import { Btn, ConfirmDialog, Dialog } from '../components/common';
import { Confetti } from '../components/Confetti';
import { loadPuzzleImage, type PuzzleImage } from '../image-utils';
import { playSound } from '../sound';

interface Result {
  timeMs: number;
  newRecord: boolean;
  medals: Medal[];
}

export function Play(props: {
  session: SavedSession;
  onExit: () => void;
  onReplay: (state: PuzzleState) => void;
  onOtherImage: () => void;
  /** Permite a la app pedir la confirmación de salida (botón atrás del sistema). */
  registerBack: (fn: (() => void) | null) => void;
}) {
  const { session } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boardRef = useRef<PuzzleBoard | null>(null);
  const [image, setImage] = useState<PuzzleImage | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [state, setState] = useState<PuzzleState>(session.puzzle);
  const [guide, setGuide] = useState(session.guide);
  const [showRef, setShowRef] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  // Tiempo de juego: solo cuenta con la app visible.
  const elapsed = useRef(session.elapsedMs);
  const since = useRef<number | null>(document.visibilityState === 'visible' ? performance.now() : null);
  const hints = useRef(session.hints);
  const finished = useRef(false);
  const guideRef = useRef(guide);
  guideRef.current = guide;

  const currentElapsed = () =>
    elapsed.current + (since.current !== null ? performance.now() - since.current : 0);

  const persist = () => {
    if (finished.current || !boardRef.current) return;
    void saveSession({
      puzzle: boardRef.current.getState(),
      elapsedMs: currentElapsed(),
      hints: hints.current,
      guide: guideRef.current,
      savedAt: Date.now(),
    });
  };

  const saveTimer = useRef(0);
  const persistSoon = () => {
    clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(persist, 400);
  };

  useEffect(() => {
    let alive = true;
    let loaded: PuzzleImage | null = null;
    loadPuzzleImage(session.puzzle.config.imageId)
      .then((img) => {
        loaded = img;
        if (alive) setImage(img);
        else img.dispose();
      })
      .catch(() => alive && setLoadError(true));
    return () => {
      alive = false;
      loaded?.dispose();
    };
  }, [session]);

  useEffect(() => {
    if (!image || !canvasRef.current) return;
    const board = new PuzzleBoard(canvasRef.current, image.img, session.puzzle, guideRef.current, {
      onPick: () => playSound('pick'),
      onMoved: (s) => {
        setState(s);
        persistSoon();
      },
      onPlaced: (s) => {
        setState(s);
        playSound('snap');
        void recordEvent({ type: 'piecePlaced' });
        persistSoon();
      },
      onComplete: (s) => void complete(s),
    });
    boardRef.current = board;
    if (new URLSearchParams(location.search).has('debug'))
      (window as unknown as { __board?: PuzzleBoard }).__board = board;
    return () => {
      persist();
      board.destroy();
      boardRef.current = null;
    };
  }, [image]);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'hidden') {
        if (since.current !== null) elapsed.current += performance.now() - since.current;
        since.current = null;
        persist();
      } else if (since.current === null) {
        since.current = performance.now();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', persist);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', persist);
      clearTimeout(saveTimer.current);
    };
  }, []);

  useEffect(() => {
    props.registerBack(() => setConfirmExit(true));
    return () => props.registerBack(null);
  }, []);

  async function complete(s: PuzzleState) {
    if (finished.current) return;
    finished.current = true;
    clearTimeout(saveTimer.current);
    const timeMs = currentElapsed();
    const c = s.config;
    const res = await recordEvent(
      {
        type: 'completed',
        levelId: c.levelId,
        mode: c.mode,
        totalPieces: s.grid.rows * s.grid.cols,
        piecesToPlace: s.toPlace,
        timeMs,
        hints: hints.current,
        playMs: timeMs,
        at: Date.now(),
      },
      c.imageId,
    );
    await clearSession();
    setTimeout(() => {
      playSound('complete');
      setResult({ timeMs, newRecord: res.newRecord, medals: res.newMedals });
      if (res.newMedals.length) setTimeout(() => playSound('medal'), 900);
    }, 350);
  }

  const askHint = () => {
    if (boardRef.current?.hint()) {
      hints.current++;
      playSound('hint');
      void recordEvent({ type: 'hint' });
      persistSoon();
    }
  };

  const toggleGuide = () => {
    const next = !guide;
    setGuide(next);
    guideRef.current = next;
    boardRef.current?.setGuide(next);
    persistSoon();
  };

  const exit = () => {
    persist();
    props.onExit();
  };

  const done = placedCount(state);
  const total = state.toPlace;

  if (loadError) {
    return (
      <main class="screen center">
        <p class="dialog-text">{T.imageMissing}</p>
        <Btn
          variant="primary"
          icon="🏠"
          label={T.exit}
          onClick={async () => {
            await clearSession();
            props.onExit();
          }}
        />
      </main>
    );
  }

  return (
    <main class="screen play">
      <header class="play-bar">
        <Btn
          icon="✖️"
          variant="ghost"
          class="round"
          aria-label={T.exit}
          onClick={() => setConfirmExit(true)}
        />
        <div class="progress" aria-label={`${done} / ${total}`}>
          <span class="progress-text">
            {done} / {total}
          </span>
          <span class="progress-bar">
            <span class="progress-fill" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
          </span>
        </div>
        <Btn
          icon="👁️"
          variant={guide ? 'primary' : 'ghost'}
          class="tool"
          label={T.guide}
          aria-pressed={guide}
          onClick={toggleGuide}
        />
        <button
          type="button"
          class="btn btn-ghost tool"
          onPointerDown={() => setShowRef(true)}
          onPointerUp={() => setShowRef(false)}
          onPointerCancel={() => setShowRef(false)}
          onPointerLeave={() => setShowRef(false)}
        >
          <span class="btn-icon">🖼️</span>
          <span class="btn-label">{T.reference}</span>
        </button>
        <Btn icon="💡" variant="ghost" class="tool" label={T.hint} onClick={askHint} />
      </header>
      <div class="board-wrap">
        <canvas ref={canvasRef} class="board" />
        {!image && <div class="center board-loading">{T.loading}</div>}
      </div>

      {showRef && image && (
        <div class="overlay ref-overlay">
          <img src={image.url} alt="" draggable={false} />
        </div>
      )}

      {confirmExit && (
        <ConfirmDialog
          icon="🦖"
          text={T.exitQ}
          yes={T.exit}
          no={T.keepPlaying}
          onNo={() => setConfirmExit(false)}
          onYes={exit}
        />
      )}

      {result && (
        <>
          <Confetti />
          <Dialog>
            <div class="dialog-icon bounce">🎉</div>
            <h2 class="celebrate-title">{T.wellDone}</h2>
            {image && <img class="celebrate-img" src={image.url} alt="" />}
            <p class="celebrate-time">⏱️ {T.timeTaken(formatDuration(result.timeMs))}</p>
            {result.newRecord && <p class="record">🏆 {T.newRecord}</p>}
            {result.medals.map((m) => (
              <p key={m.id} class="medal-new">
                <span>{m.icon}</span> {T.newMedal} <strong>{m.name}</strong>
              </p>
            ))}
            <div class="dialog-actions">
              <Btn icon="🔁" variant="primary" label={T.again} onClick={() => props.onReplay(state)} />
              <Btn icon="🖼️" variant="secondary" label={T.otherImage} onClick={props.onOtherImage} />
            </div>
          </Dialog>
        </>
      )}
    </main>
  );
}
