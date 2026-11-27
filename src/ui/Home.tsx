import { useState, type FormEvent } from 'react';
import { Poster } from '../art/Poster.tsx';
import { normalizeCode } from '../engine/room.ts';
import { errorText, useT } from '../i18n.ts';
import { BackendError, storage } from '../net/backend.ts';
import type { RoomApi } from '../net/useRoom.ts';

export function Home({ room, onRules }: { room: RoomApi; onRules: () => void }) {
  const { t } = useT();
  const urlCode = normalizeCode(new URLSearchParams(location.search).get('room') ?? '');
  const [mode, setMode] = useState<'menu' | 'create' | 'join'>(urlCode ? 'join' : 'menu');
  const [name, setName] = useState(storage('sc.name') ?? '');
  const [code, setCode] = useState(urlCode);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    storage('sc.name', name.trim());
    try {
      if (mode === 'create') await room.create(name);
      else await room.join(normalizeCode(code), name);
      if (urlCode) history.replaceState(null, '', location.pathname);
    } catch (e) {
      setErr(errorText(t, e instanceof BackendError ? e.code : 'server_error'));
    } finally {
      setBusy(false);
    }
  };


  return (
    <main className="home">
      <div className="poster">
        <Poster />
      </div>
      {mode === 'menu' ? (
        <div className="home-actions">
          <button className="btn order block" onClick={() => setMode('create')}>
            {t('createRoom')}
          </button>
          <button className="btn republic block" onClick={() => setMode('join')}>
            {t('joinRoom')}
          </button>
          <button className="btn ghost block" style={{ color: 'var(--ink)' }} onClick={onRules}>
            {t('howToPlay')}
          </button>
        </div>
      ) : (
        <form className="paper" onSubmit={submit}>
          <h2>{mode === 'create' ? t('createRoom') : t('joinRoom')}</h2>
          {mode === 'join' && (
            <div className="field">
              <label htmlFor="code">{t('roomCode')}</label>
              <input
                id="code"
                className="input code"
                value={code}
                onChange={(e) => setCode(normalizeCode(e.target.value))}
                autoCapitalize="characters"
                autoComplete="off"
                inputMode="text"
                maxLength={4}
                placeholder="ABCD"
                required
              />
            </div>
          )}
          <div className="field">
            <label htmlFor="name">{t('yourName')}</label>
            <input
              id="name"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={16}
              autoComplete="nickname"
              required
              autoFocus={mode === 'create' || !!urlCode}
            />
          </div>
          <div className="row">
            <button type="button" className="btn ghost paper-ghost" style={{ color: 'var(--ink)' }} onClick={() => setMode('menu')}>
              {t('back')}
            </button>
            <button type="submit" className={`btn ${mode === 'create' ? 'order' : 'republic'}`} disabled={busy || !name.trim() || (mode === 'join' && code.length !== 4)}>
              {mode === 'create' ? t('create') : t('join')}
            </button>
          </div>
          {err && <p className="error">{err}</p>}
        </form>
      )}
    </main>
  );
}
