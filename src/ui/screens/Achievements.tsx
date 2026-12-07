import { useEffect, useState } from 'preact/hooks';
import { LEVELS, getLevel } from '../../core/levels';
import { MEDALS, formatDuration, type Stats } from '../../core/stats';
import { T } from '../../texts';
import type { HistoryEntry } from '../../storage/db';
import { loadStats, recentHistory } from '../../storage/stats-repo';
import { TopBar } from '../components/common';
import { useThumbUrl } from '../hooks';

function HistoryItem({ h }: { h: HistoryEntry }) {
  const url = useThumbUrl(h.imageId);
  const level = getLevel(h.levelId);
  return (
    <li class="history-item">
      <span class="history-thumb">{url ? <img src={url} alt="" /> : '🧩'}</span>
      <span class="history-info">
        <strong>
          {level ? `${level.icon} ${level.name}` : `🎛️ ${T.custom}`} · {T.pieces(h.totalPieces)}
        </strong>
        <small>
          {new Date(h.at).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })} ·{' '}
          {T.modeShort[h.mode]}
          {h.mode === 'missing' ? ` (${h.piecesToPlace})` : ''}
        </small>
      </span>
      <span class="history-time">⏱️ {formatDuration(h.timeMs)}</span>
    </li>
  );
}

export function Achievements({ onBack }: { onBack: () => void }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  useEffect(() => {
    void loadStats().then(setStats);
    void recentHistory(10).then(setHistory);
  }, []);
  if (!stats) return <main class="screen center">{T.loading}</main>;

  const tiles = [
    { icon: '🧩', value: stats.completed, label: T.statCompleted },
    { icon: '✋', value: stats.piecesPlaced, label: T.statPieces },
    { icon: '⏱️', value: formatDuration(stats.totalPlayMs), label: T.statTime },
    { icon: '🚀', value: stats.started, label: T.statStarted },
    { icon: '💡', value: stats.hintsUsed, label: T.statHints },
  ];

  return (
    <main class="screen">
      <TopBar title={T.statsTitle} onBack={onBack} />
      <div class="scroll">
        {stats.completed === 0 && <p class="empty-note">{T.noGamesYet}</p>}
        <div class="stat-tiles">
          {tiles.map((t) => (
            <div class="stat-tile" key={t.label}>
              <span class="stat-icon">{t.icon}</span>
              <span class="stat-value">{t.value}</span>
              <span class="stat-label">{t.label}</span>
            </div>
          ))}
        </div>

        <h2 class="section-title">🏅 {T.medals}</h2>
        <div class="medals">
          {MEDALS.map((m) => {
            const got = !!stats.medals[m.id];
            return (
              <div key={m.id} class={`medal ${got ? 'got' : 'locked'}`} title={m.description}>
                <span class="medal-icon">{m.icon}</span>
                <strong>{m.name}</strong>
                <small>{m.description}</small>
              </div>
            );
          })}
        </div>

        <h2 class="section-title">🏆 {T.bestTimes}</h2>
        <div class="best-times">
          {LEVELS.map((l) => (
            <div key={l.id} class="best">
              <span>
                {l.icon} {l.name}
              </span>
              <strong>
                {stats.bestTimes[l.id] !== undefined ? formatDuration(stats.bestTimes[l.id]!) : '—'}
              </strong>
            </div>
          ))}
        </div>

        {history.length > 0 && (
          <>
            <h2 class="section-title">📜 {T.recent}</h2>
            <ul class="history">
              {history.map((h) => (
                <HistoryItem key={h.id} h={h} />
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
}
