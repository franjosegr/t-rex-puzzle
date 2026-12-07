import { useState } from 'preact/hooks';
import { T } from '../../texts';
import type { Settings as SettingsT } from '../../storage/db';
import { resetStats } from '../../storage/stats-repo';
import { ConfirmDialog, HoldButton, Toast, TopBar } from '../components/common';

function Toggle({
  icon,
  label,
  value,
  onChange,
}: {
  icon: string;
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      class="toggle-row"
      role="switch"
      aria-checked={value}
      onClick={() => onChange(!value)}
    >
      <span class="toggle-icon">{icon}</span>
      <span class="toggle-label">{label}</span>
      <span class={`switch ${value ? 'on' : ''}`}>
        <span class="knob" />
      </span>
    </button>
  );
}

export function SettingsScreen(props: {
  settings: SettingsT;
  onChange: (patch: Partial<SettingsT>) => void;
  onBack: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  return (
    <main class="screen">
      <TopBar title={T.settings} onBack={props.onBack} />
      <div class="scroll settings">
        <Toggle
          icon="🔊"
          label={T.soundOn}
          value={props.settings.sound}
          onChange={(v) => props.onChange({ sound: v })}
        />
        <Toggle
          icon="👁️"
          label={T.guideDefault}
          value={props.settings.guideDefault}
          onChange={(v) => props.onChange({ guideDefault: v })}
        />
        <div class="adult-zone">
          <p class="note">{T.settingsNote}</p>
          <HoldButton label={T.resetStats} hint={T.resetHold} onDone={() => setConfirm(true)} />
        </div>
      </div>
      {confirm && (
        <ConfirmDialog
          icon="⚠️"
          text={T.resetQ}
          yes={T.resetStats}
          no={T.cancel}
          onNo={() => setConfirm(false)}
          onYes={async () => {
            await resetStats();
            setConfirm(false);
            setToast(T.resetDone);
          }}
        />
      )}
      {toast && <Toast text={toast} onDone={() => setToast(null)} />}
    </main>
  );
}
