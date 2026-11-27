import { useT } from '../i18n.ts';

function RulesEn() {
  return (
    <div className="rules-text">
      <p>
        <b>1932.</b> A fragile Republic holds the line against the rising <b>Iron Order</b>. Most players are loyal Republicans, but the Iron Order hides
        among you — and one of them is <b>the Shadow</b>, the one who would be Chancellor.
      </p>
      <h3>Teams &amp; goals</h3>
      <ul>
        <li>
          <b>Republic</b> wins by enacting 5 Republic decrees or by executing the Shadow.
        </li>
        <li>
          <b>Iron Order</b> wins by enacting 6 Order decrees, or by electing the Shadow as Chancellor once 3 Order decrees are on the board.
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

function RulesHu() {
  return (
    <div className="rules-text">
      <p>
        <b>1932.</b> A törékeny Köztársaság próbál ellenállni a feltörekvő <b>Vasrendnek</b>. A legtöbb játékos hűséges köztársasági, de a Vasrend
        köztetek rejtőzik — és egyikük maga <b>az Árnyék</b>, aki kancellár akar lenni.
      </p>
      <h3>Csapatok és célok</h3>
      <ul>
        <li>
          A <b>Köztársaság</b> nyer, ha 5 köztársasági rendelet életbe lép, vagy ha kivégzik az Árnyékot.
        </li>
        <li>
          A <b>Vasrend</b> nyer, ha 6 vasrendi rendelet életbe lép, vagy ha az Árnyékot Kancellárrá választják, miután már 3 vasrendi rendelet van a
          táblán.
        </li>
      </ul>
      <p>
        Csapatok: 5 játékos: 3 + 1 + Árnyék · 6: 4 + 1 + Á · 7: 4 + 2 + Á · 8: 5 + 2 + Á · 9: 5 + 3 + Á · 10: 6 + 3 + Á. A pakliban 6 köztársasági és 11
        vasrendi rendelet van.
      </p>
      <h3>Éjszaka</h3>
      <p>
        A vasrendi tagok megismerik egymást és az Árnyékot. 5–6 játékosnál az Árnyék is ismeri a Vasrendet; 7–10 játékosnál az Árnyék senkit sem ismer.
      </p>
      <h3>Egy kör menete</h3>
      <ul>
        <li>
          <b>Választás.</b> Az elnökség az óramutató járásával megegyezően halad. Az Elnök Kancellárt jelöl. Az előző körben <i>megválasztott</i> Elnök
          és Kancellár nem jelölhető (ha már csak 5 játékos él, csak az előző Kancellár). Mindenki egyszerre szavaz Ja!/Nein! kártyával; az igenek
          többsége kell a megválasztáshoz (döntetlen = bukás).
        </li>
        <li>
          <b>Választáskövető.</b> Minden sikertelen szavazás eggyel lépteti. Három egymást követő sikertelen kormány után a legfelső rendelet életbe lép
          (képessége elvész), a követő visszaáll, és a jelölhetőségi korlátozás megszűnik.
        </li>
        <li>
          <b>Törvényhozás.</b> Az Elnök húz 3 rendeletet, titokban eldob 1-et, a maradék 2-t átadja a Kancellárnak, aki 1-et beiktat, a másikat eldobja.
          Közben tilos a kommunikáció! Utána bárki bármit mondhat — és hazudhat is.
        </li>
        <li>
          <b>Végrehajtás.</b> Egyes vasrendi rendeletek elnöki képességet adnak, amit kötelező használni: hűségvizsgálat (párttagság megnézése; mindenkit
          csak egyszer), rendkívüli választás (a következő Elnök kijelölése, utána a sorrend folytatódik), rendelet-lesés (a 3 felső lap megnézése),
          kivégzés.
        </li>
        <li>
          <b>Vétó.</b> 5 vasrendi rendelet után a Kancellár vétót javasolhat. Ha az Elnök egyetért, mindkét rendelet eldobásra kerül, és a
          választáskövető lép egyet.
        </li>
      </ul>
      <p>Ha 3-nál kevesebb rendelet marad a húzópakliban, összekeverik a dobópaklival.</p>
      <p>Bármiről lehet hazudni — kivéve, hogy kivégzéskor, illetve 3 vasrendi rendelet utáni kancellárrá választáskor az Árnyék kiléte kiderül (ezt az app intézi).</p>
    </div>
  );
}

export function RulesSheet({ onClose }: { onClose: () => void }) {
  const { t, lang } = useT();
  return (
    <div className="overlay scroll" role="dialog">
      <h1 className="overlay-title">{t('rules')}</h1>
      <div className="paper drawer">{lang === 'hu' ? <RulesHu /> : <RulesEn />}</div>
      <button className="btn" onClick={onClose}>
        {t('close')}
      </button>
    </div>
  );
}
