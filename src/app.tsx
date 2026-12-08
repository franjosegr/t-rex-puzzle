import { useEffect, useRef, useState } from 'preact/hooks';
import { createPuzzle, type PuzzleConfig } from './core/puzzle';
import { randomSeed } from './core/random';
import type { SavedSession, Settings } from './storage/db';
import { requestPersistence } from './storage/db';
import { loadSession, saveSession } from './storage/session';
import { loadSettings, saveSettings } from './storage/settings';
import { recordEvent } from './storage/stats-repo';
import { T } from './texts';
import { decideBack, type BackAction } from './ui/back';
import type { DecodedImage } from './ui/image-utils';
import { bindSystemBack } from './ui/system-back';
import { setSoundEnabled, unlockAudio } from './ui/sound';
import { Achievements } from './ui/screens/Achievements';
import { Home } from './ui/screens/Home';
import { ImageAdjust } from './ui/screens/ImageAdjust';
import { ImagePicker } from './ui/screens/ImagePicker';
import { Play } from './ui/screens/Play';
import { SettingsScreen } from './ui/screens/Settings';
import { Setup } from './ui/screens/Setup';

type Screen =
  | { name: 'home' }
  | { name: 'picker' }
  | { name: 'adjust'; image: DecodedImage }
  | { name: 'setup'; imageId: string }
  | { name: 'play'; session: SavedSession; key: number }
  | { name: 'achievements' }
  | { name: 'settings' };

const HOME: Screen = { name: 'home' };

export function App() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [hasSession, setHasSession] = useState(false);
  const [stack, setStack] = useState<Screen[]>([HOME]);
  const backHandler = useRef<(() => void) | null>(null);
  const stackRef = useRef(stack);
  stackRef.current = stack;

  const refreshSession = () => loadSession().then((s) => setHasSession(!!s));

  useEffect(() => {
    void loadSettings().then((s) => {
      setSoundEnabled(s.sound);
      setSettings(s);
    });
    void refreshSession();
    void requestPersistence();
    const unlock = () => unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: true });

    // El botón "atrás" del sistema navega dentro de la app (y en el juego pide confirmación).
    return bindSystemBack(handleBack);
  }, []);

  /** Atrás del navegador o del sistema. Devuelve 'root' si ya estábamos en Inicio. */
  function handleBack(): BackAction {
    const action = decideBack({
      hasScreenHandler: !!backHandler.current,
      stackDepth: stackRef.current.length,
    });
    if (action === 'screen') backHandler.current?.();
    else if (action === 'pop') setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
    return action;
  }

  if (!settings) return <main class="screen center">{T.loading}</main>;

  const push = (s: Screen) => setStack((st) => [...st, s]);
  const replace = (s: Screen) => setStack((st) => [...st.slice(0, -1), s]);
  const back = () => setStack((st) => (st.length > 1 ? st.slice(0, -1) : st));
  const goHome = () => {
    setStack([HOME]);
    void refreshSession();
  };

  const updateSettings = async (patch: Partial<Settings>) => {
    const next = await saveSettings(patch);
    setSoundEnabled(next.sound);
    setSettings(next);
  };

  const startGame = async (config: PuzzleConfig) => {
    const old = await loadSession();
    if (old) await recordEvent({ type: 'abandoned', playMs: old.elapsedMs });
    const puzzle = createPuzzle(config, randomSeed());
    await recordEvent({ type: 'started' });
    const session: SavedSession = {
      puzzle,
      elapsedMs: 0,
      hints: 0,
      guide: settings.guideDefault,
      savedAt: Date.now(),
    };
    await saveSession(session);
    void updateSettings({
      lastLevel: config.levelId,
      lastMode: config.mode,
      ...(config.mode === 'missing' ? { lastMissing: config.missing } : {}),
      ...(config.levelId === 'custom' ? { lastCustom: config.requestedPieces } : {}),
    });
    setStack([HOME, { name: 'play', session, key: Date.now() }]);
  };

  const continueGame = async () => {
    const session = await loadSession();
    if (session) push({ name: 'play', session, key: Date.now() });
    else setHasSession(false);
  };

  const screen = stack[stack.length - 1];
  switch (screen.name) {
    case 'home':
      return (
        <Home
          hasSession={hasSession}
          onPlay={() => push({ name: 'picker' })}
          onContinue={continueGame}
          onAchievements={() => push({ name: 'achievements' })}
          onSettings={() => push({ name: 'settings' })}
        />
      );
    case 'picker':
      return (
        <ImagePicker
          onBack={back}
          onSelect={(imageId) => push({ name: 'setup', imageId })}
          onNewImage={(image) => push({ name: 'adjust', image })}
        />
      );
    case 'adjust':
      return (
        <ImageAdjust
          image={screen.image}
          onCancel={back}
          onSaved={(imageId) => replace({ name: 'setup', imageId })}
        />
      );
    case 'setup':
      return <Setup imageId={screen.imageId} settings={settings} onBack={back} onStart={startGame} />;
    case 'play':
      return (
        <Play
          key={screen.key}
          session={screen.session}
          onExit={goHome}
          onReplay={(state) => void startGame(state.config)}
          onOtherImage={() => {
            setStack([HOME, { name: 'picker' }]);
            void refreshSession();
          }}
          registerBack={(fn) => (backHandler.current = fn)}
        />
      );
    case 'achievements':
      return <Achievements onBack={back} />;
    case 'settings':
      return <SettingsScreen settings={settings} onChange={updateSettings} onBack={back} />;
  }
}
