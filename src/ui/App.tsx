import { useEffect, useMemo, useState } from 'react';
import { detectLang, LangContext, makeT, type Lang } from '../i18n.ts';
import { storage } from '../net/backend.ts';
import { useRoom } from '../net/useRoom.ts';
import { Game } from './Game.tsx';
import { Home } from './Home.tsx';
import { Lobby } from './Lobby.tsx';
import { RulesSheet } from './RulesSheet.tsx';
import { TopBar } from './TopBar.tsx';
import { usePwaUpdate } from './pwa.ts';

export function App() {
  const [lang, setLangState] = useState<Lang>(detectLang);
  const t = useMemo(() => makeT(lang), [lang]);
  const ctx = useMemo(
    () => ({
      lang,
      t,
      setLang: (l: Lang) => {
        storage('sc.lang', l);
        setLangState(l);
      },
    }),
    [lang, t],
  );
  const room = useRoom();
  const [rulesOpen, setRulesOpen] = useState(false);
  usePwaUpdate();

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t('appName');
  }, [lang, t]);

  const view = room.view;
  let screen;
  if (room.booting) screen = <div className="status">{t('connecting')}</div>;
  else if (!view) screen = <Home room={room} />;
  else if (view.game) screen = <Game room={room} view={view} game={view.game} />;
  else screen = <Lobby room={room} view={view} />;

  return (
    <LangContext.Provider value={ctx}>
      <div className="app">
        <TopBar view={view} status={room.status} onRules={() => setRulesOpen(true)} />
        {screen}
      </div>
      {rulesOpen && <RulesSheet onClose={() => setRulesOpen(false)} />}
    </LangContext.Provider>
  );
}
