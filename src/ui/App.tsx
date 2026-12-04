import { useEffect, useMemo, useState } from 'react';
import { detectLang, LangContext, makeT, type Lang } from '../i18n.ts';
import { useRoom } from '../net/useRoom.ts';
import { Game } from './Game.tsx';
import { Home } from './Home.tsx';
import { Lobby } from './Lobby.tsx';
import { RulesSheet } from './RulesSheet.tsx';
import { InstallPrompt } from './InstallPrompt.tsx';
import { RotateHint } from './RotateHint.tsx';
import { usePwaUpdate } from './pwa.ts';

export function App() {
  const [lang, setLangState] = useState<Lang>(detectLang);
  const t = useMemo(() => makeT(lang), [lang]);
  const ctx = useMemo(
    () => ({
      lang,
      t,
      setLang: (l: Lang) => setLangState(l),
    }),
    [lang, t],
  );
  const room = useRoom();
  const [rulesOpen, setRulesOpen] = useState(false);
  const g = room.view?.game;
  usePwaUpdate(!room.booting && (!g || g.phase === 'game_over'));

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t('appName');
  }, [lang, t]);

  const view = room.view;
  let screen;
  const onRules = () => setRulesOpen(true);
  if (room.booting) screen = <div className="status">{t('connecting')}</div>;
  else if (!view) screen = <Home room={room} onRules={onRules} />;
  else if (view.game) screen = <Game room={room} view={view} game={view.game} onRules={onRules} />;
  else screen = <Lobby room={room} view={view} onRules={onRules} />;

  return (
    <LangContext.Provider value={ctx}>
      <div className="app">
        {view && room.status !== 'online' && (
          <div className="conn-banner" role="status">
            {room.status === 'offline' ? t('reconnecting') : t('connecting')}
          </div>
        )}
        {screen}
      </div>
      {rulesOpen && <RulesSheet onClose={() => setRulesOpen(false)} />}
      <InstallPrompt active={!room.booting && !view} />
      <RotateHint />
    </LangContext.Provider>
  );
}
