import { useEffect, useState } from 'preact/hooks';
import { computeGrid } from '../../core/grid';
import { CUSTOM_MAX, CUSTOM_MIN, LEVELS, clampCustomPieces } from '../../core/levels';
import { clampMissing, type GameMode, type PuzzleConfig } from '../../core/puzzle';
import { T } from '../../texts';
import type { Settings } from '../../storage/db';
import { Btn, TopBar } from '../components/common';
import { useThumbUrl } from '../hooks';
import { imageAspect } from '../image-utils';

export function Setup(props: {
  imageId: string;
  settings: Settings;
  onBack: () => void;
  onStart: (config: PuzzleConfig) => void;
}) {
  const { settings } = props;
  const thumb = useThumbUrl(props.imageId);
  const [aspect, setAspect] = useState<number | null>(null);
  const [mode, setMode] = useState<GameMode>(settings.lastMode);
  const [missing, setMissing] = useState(settings.lastMissing);
  const [custom, setCustom] = useState(clampCustomPieces(settings.lastCustom));

  useEffect(() => {
    void imageAspect(props.imageId).then((a) => setAspect(a ?? 4 / 3));
  }, [props.imageId]);

  if (aspect === null) return <main class="screen center">{T.loading}</main>;

  const start = (levelId: string, requestedPieces: number) => {
    const g = computeGrid(requestedPieces, aspect);
    props.onStart({
      imageId: props.imageId,
      aspect,
      levelId,
      requestedPieces,
      mode,
      missing: clampMissing(missing, g.rows * g.cols),
    });
  };

  const customGrid = computeGrid(custom, aspect);
  const customTotal = customGrid.rows * customGrid.cols;

  return (
    <main class="screen">
      <TopBar
        title={T.setupTitle}
        onBack={props.onBack}
        right={thumb ? <img class="setup-thumb" src={thumb} alt="" /> : undefined}
      />
      <div class="scroll setup">
        <div class="mode-row">
          <button
            type="button"
            class={`mode-card ${mode === 'full' ? 'selected' : ''}`}
            onClick={() => setMode('full')}
          >
            <span class="mode-icon">🧩</span>
            <strong>{T.modeFull}</strong>
            <small>{T.modeFullDesc}</small>
          </button>
          <button
            type="button"
            class={`mode-card ${mode === 'missing' ? 'selected' : ''}`}
            onClick={() => setMode('missing')}
          >
            <span class="mode-icon">🕳️</span>
            <strong>{T.modeMissing}</strong>
            <small>{T.modeMissingDesc}</small>
          </button>
        </div>

        {mode === 'missing' && (
          <div class="stepper-row">
            <span class="stepper-label">{T.missingCount}</span>
            <Stepper value={missing} min={1} max={CUSTOM_MAX - 1} onChange={setMissing} />
          </div>
        )}

        <h2 class="section-title">{T.chooseLevel}</h2>
        <div class="levels">
          {LEVELS.map((l) => {
            const g = computeGrid(l.pieces, aspect);
            const total = g.rows * g.cols;
            const last = settings.lastLevel === l.id;
            return (
              <Btn
                key={l.id}
                variant="secondary"
                class={`level ${last ? 'last' : ''}`}
                onClick={() => start(l.id, l.pieces)}
              >
                {last && <span class="badge">⭐ {T.lastPlayed}</span>}
                <span class="level-icon">{l.icon}</span>
                <strong>{l.name}</strong>
                <span class="level-pieces">{T.pieces(total)}</span>
                {mode === 'missing' && (
                  <span class="level-missing">{T.missingOf(clampMissing(missing, total))}</span>
                )}
              </Btn>
            );
          })}
        </div>

        <div class={`custom ${settings.lastLevel === 'custom' ? 'last' : ''}`}>
          <h2 class="section-title">🎛️ {T.custom}</h2>
          <Stepper
            value={custom}
            min={CUSTOM_MIN}
            max={CUSTOM_MAX}
            onChange={(v) => setCustom(clampCustomPieces(v))}
          />
          <input
            type="range"
            class="slider"
            min={CUSTOM_MIN}
            max={CUSTOM_MAX}
            value={custom}
            onInput={(e) => setCustom(clampCustomPieces(Number((e.currentTarget as HTMLInputElement).value)))}
          />
          {customTotal !== custom && (
            <p class="note">{T.realPieces(customTotal, customGrid.rows, customGrid.cols)}</p>
          )}
          {mode === 'missing' && <p class="note">{T.missingOf(clampMissing(missing, customTotal))}</p>}
          <Btn
            variant="primary"
            icon="▶️"
            label={T.playCustom(customTotal)}
            onClick={() => start('custom', custom)}
          />
        </div>
      </div>
    </main>
  );
}

export function Stepper({
  value,
  min,
  max,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <div class="stepper">
      <Btn
        variant="secondary"
        class="round"
        icon="➖"
        aria-label="Menos"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      />
      <span class="stepper-value">{value}</span>
      <Btn
        variant="secondary"
        class="round"
        icon="➕"
        aria-label="Más"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      />
    </div>
  );
}
