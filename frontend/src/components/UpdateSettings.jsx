import Icon from "./Icon";

function checkedAgo(secs) {
  if (!secs) return "Never checked";
  const mins = Math.max(0, Math.floor((Date.now() / 1000 - secs) / 60));
  if (mins < 1)  return "Checked just now";
  if (mins < 60) return `Checked ${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Checked ${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `Checked ${days} day${days === 1 ? "" : "s"} ago`;
}

export default function UpdateSettings({ updates }) {
  const { status: s, checking, check, install, setAuto } = updates;
  if (!s) return <div className="card-title">Updates</div>;
  const busy = !!s.phase;

  return (
    <>
      <div className="card-title">Updates</div>

      <div className="update-row">
        <div>
          <div className="update-version">VidVlt {s.version}</div>
          {!s.from_source && (
            <div className="field-hint">
              {checkedAgo(s.checked_at)}
              {s.checked_at && !s.available && !s.error && (s.latest ? " · you have the newest version" : " · no release out yet")}
            </div>
          )}
        </div>
        {!s.from_source && (
          <button className="btn-secondary update-check" onClick={check} disabled={checking || busy}>
            <Icon name="refresh" size={14} className={checking ? "spin" : ""} />{checking ? "Checking…" : "Check now"}
          </button>
        )}
      </div>

      {s.available && (
        <div className="update-new">
          <div className="update-row">
            <div>
              <b>VidVlt {s.latest} is out</b>
              {s.notes_url && <a className="update-notes" href={s.notes_url} target="_blank" rel="noreferrer">What&rsquo;s new<Icon name="external" size={12} /></a>}
            </div>
            {!s.blocked && (
              <button className="btn-primary" onClick={install} disabled={busy || checking}>
                {busy ? "Updating…" : "Update and restart"}
              </button>
            )}
          </div>
          {busy ? (
            <>
              <progress className="update-progress" value={s.phase === "downloading" ? s.progress : 1} max="1" aria-label="Download" />
              <div className="field-hint" role="status">
                {s.phase === "downloading" ? `Downloading… ${Math.round(s.progress * 100)}%`
                  : s.phase === "verifying" ? "Checking the download…" : "Restarting…"}
              </div>
            </>
          ) : !s.blocked && (
            <div className="field-hint">
              VidVlt closes, updates itself and starts again, and this page reloads. Your library and
              settings stay as they are, and a running video download carries on afterwards.
            </div>
          )}
        </div>
      )}

      {s.blocked && (s.available || s.from_source) && <div className="msg show warn">{s.blocked}</div>}
      {s.error && !busy && <div className="msg show err" role="alert">{s.error}</div>}

      {!s.from_source && (
        <>
          <label className="pfx-setting update-auto">
            <input type="checkbox" checked={s.auto} onChange={e => setAuto(e.target.checked)} />
            Check for a new version once a day
          </label>
          <div className="field-hint">
            It asks GitHub which release is the newest and only tells you. Nothing installs until you say so.
          </div>
        </>
      )}
    </>
  );
}
