import mascot from '../../assets/images/mascot.svg';
import { T } from '../../texts';
import { Btn } from '../components/common';

export function Home(props: {
  hasSession: boolean;
  onPlay: () => void;
  onContinue: () => void;
  onAchievements: () => void;
  onSettings: () => void;
}) {
  return (
    <main class="screen home">
      <div class="home-settings">
        <Btn icon="⚙️" variant="ghost" class="round" aria-label={T.settings} onClick={props.onSettings} />
      </div>
      <img class="mascot" src={mascot} alt="" draggable={false} />
      <h1 class="home-title">{T.hello}</h1>
      <div class="home-actions">
        {props.hasSession && (
          <Btn icon="▶️" variant="big" class="pulse" label={T.continue} onClick={props.onContinue} />
        )}
        <Btn icon="🧩" variant={props.hasSession ? 'primary' : 'big'} label={T.play} onClick={props.onPlay} />
        <Btn icon="🏅" variant="secondary" label={T.achievements} onClick={props.onAchievements} />
      </div>
    </main>
  );
}
