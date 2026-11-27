import type { RoundRecord } from '../engine/types.ts';
import { useT, type MsgKey } from '../i18n.ts';

export function HistoryTable({ history, names }: { history: RoundRecord[]; names: Record<string, string> }) {
  const { t } = useT();
  const rows = history.filter((r) => r.chancellorId || r.enacted);
  if (!rows.length) return <p className="muted">{t('noHistory')}</p>;
  return (
    <table className="history-table">
      <thead>
        <tr>
          <th>#</th>
          <th>
            {t('president')} → {t('chancellor')}
          </th>
          <th>Ja!/Nein!</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.round}>
            <td>{t('hist_round', { n: r.round })}</td>
            <td>
              <b>{names[r.presidentId]}</b>
              {r.specialElection ? ' ★' : ''} → {r.chancellorId ? names[r.chancellorId] : '—'}
              {r.power && (
                <div className="muted" style={{ fontSize: 12 }}>
                  {t(`power_${r.power}` as MsgKey)}
                  {r.powerTargetId ? `: ${names[r.powerTargetId]}` : ''}
                </div>
              )}
            </td>
            <td>
              {r.votes && (
                <div className="votes-inline">
                  {Object.entries(r.votes).map(([id, v]) => (
                    <span key={id} className={v ? 'ja' : 'nein'} title={names[id]}>
                      {names[id].slice(0, 3)}
                    </span>
                  ))}
                </div>
              )}
            </td>
            <td style={{ whiteSpace: 'nowrap' }}>
              {r.enacted && <span className={`policy-pip ${r.enacted}`} />}
              {r.votes && !r.elected && <span className="muted"> {t('hist_failed')}</span>}
              {r.chaos && <span className="muted"> {t('hist_chaos')}</span>}
              {r.vetoed && <span className="muted"> {t('hist_vetoed')}</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function HistorySheet({ history, names, onClose }: { history: RoundRecord[]; names: Record<string, string>; onClose: () => void }) {
  const { t } = useT();
  return (
    <div className="overlay scroll" role="dialog">
      <h1 className="overlay-title">{t('history')}</h1>
      <div className="paper drawer">
        <HistoryTable history={history} names={names} />
      </div>
      <button className="btn" onClick={onClose}>
        {t('close')}
      </button>
    </div>
  );
}
