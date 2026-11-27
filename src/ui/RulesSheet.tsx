import { useT } from '../i18n.ts';

function RulesEn() {
  return (
    <div className="rules-text">
      <p>
        <b>1932.</b> The young Republic is fragile. Unemployment is high, the streets are restless, and the <b>Iron Order</b> &mdash; a movement of
        uniforms, rallies and iron fists &mdash; promises order at the price of freedom. Most of you are loyal Republicans trying to save democracy. But
        the Order hides among you, and one of them is <b>the Shadow</b>: a would-be dictator waiting to be handed power legally.
      </p>
      <h3>Teams &amp; goals</h3>
      <ul>
        <li>
          <b>Republic</b> wins by passing 5 Republic decrees, or by unmasking and executing the Shadow.
        </li>
        <li>
          <b>Iron Order</b> wins when the Republic falls: 6 Order decrees become law, or the Shadow is elected Chancellor once 3 Order decrees are on
          the board.
        </li>
      </ul>
      <p>
        Teams: 5 players: 3 + 1 + Shadow · 6: 4 + 1 + S · 7: 4 + 2 + S · 8: 5 + 2 + S · 9: 5 + 3 + S · 10: 6 + 3 + S. The deck has 6 Republic and 11 Order
        decrees.
      </p>
      <h3>Night</h3>
      <p>
        Order members learn each other and the Shadow. In 5–6 player games the Shadow also knows the Order; with 7–10 players the Shadow knows nobody.
      </p>
      <h3>Each round</h3>
      <ul>
        <li>
          <b>Election.</b> The presidency passes clockwise. The President nominates a Chancellor. The last <i>elected</i> President and Chancellor are
          term-limited (with only 5 players alive, only the last Chancellor is). Everyone votes Ja!/Nein! at once; a strict majority of Ja! elects the
          government.
        </li>
        <li>
          <b>Election tracker.</b> A failed vote advances it. After three failed governments in a row the top decree is enacted (its power is ignored),
          the tracker resets and term limits are forgotten.
        </li>
        <li>
          <b>Legislative session.</b> The President draws 3 decrees, discards 1 in secret and passes 2 to the Chancellor, who enacts 1 and discards the
          other. No talking during the session! Afterwards anyone may say anything — and lie.
        </li>
        <li>
          <b>Executive action.</b> Some Order decrees give the President a power, which must be used: investigate loyalty (see party membership; each
          player once), special election (pick the next President; afterwards the order resumes), policy peek (see the top 3 decrees), execution.
        </li>
        <li>
          <b>Veto.</b> After 5 Order decrees, the Chancellor may propose to veto the agenda. If the President agrees, both decrees are discarded and the
          election tracker advances.
        </li>
      </ul>
      <p>When fewer than 3 decrees remain in the draw pile, it is shuffled together with the discard pile.</p>
      <p>
        Lying is allowed about anything — except that the Shadow must reveal themselves if executed or elected Chancellor after 3 Order decrees (the app
        handles that).
      </p>
    </div>
  );
}

export function RulesSheet({ onClose }: { onClose: () => void }) {
  const { t } = useT();
  return (
    <div className="overlay scroll" role="dialog">
      <h1 className="overlay-title">{t('rules')}</h1>
      <div className="paper drawer"><RulesEn /></div>
      <button className="btn" onClick={onClose}>
        {t('close')}
      </button>
    </div>
  );
}
