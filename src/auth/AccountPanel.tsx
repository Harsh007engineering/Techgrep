import { Cloud, CloudOff, Download, LogOut, RefreshCw, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  signInWithGoogle,
  signOutGoogle,
  syncWithGoogle,
  useGoogleAuth,
} from './googleSync'

function formatSynced(iso: string | null): string {
  if (!iso) return 'Not synced yet'
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export function GoogleAccountPanel() {
  const auth = useGoogleAuth()
  const busy = auth.status === 'loading' || auth.status === 'syncing'

  return (
    <div className="google-panel" aria-label="Google account sync">
      <div className="google-panel-head">
        <strong>
          {auth.profile ? <Cloud size={15} /> : <CloudOff size={15} />}
          Google / Gmail sync
        </strong>
        <span className={`google-badge state-${auth.status}`}>
          {auth.status === 'synced'
            ? 'Synced'
            : auth.status === 'syncing'
              ? 'Syncing…'
              : auth.status === 'loading'
                ? 'Connecting…'
                : auth.status === 'token-expired'
                  ? 'Reconnect'
                  : auth.status === 'unconfigured'
                    ? 'Setup needed'
                    : auth.status === 'error'
                      ? 'Sync error'
                      : 'Local only'}
        </span>
      </div>

      {!auth.configured && (
        <div className="google-setup">
          <p>
            Cloud sync stores your 90-day and Handbook progress privately in your Google Drive
            App Data folder (no backend server or client secret needed). Add{' '}
            <code>VITE_GOOGLE_CLIENT_ID</code> to enable sign-in.
          </p>
          <details className="google-setup-details">
            <summary>Quick setup steps</summary>
            <ol>
              <li>Enable <strong>Google Drive API</strong> in Google Cloud Console.</li>
              <li>Create a <strong>Web application</strong> OAuth Client ID and add your site origin.</li>
              <li>Set <code>VITE_GOOGLE_CLIENT_ID</code> in <code>.env.local</code> or Vercel env vars.</li>
            </ol>
            <p className="google-setup-note">
              Full instructions: <code>docs/GOOGLE_SYNC_SETUP.md</code>. Local progress and JSON
              backups keep working without configuration.
            </p>
          </details>
        </div>
      )}

      {auth.configured && !auth.profile && (
        <div className="google-cta-box">
          <p>
            Sign in with your Gmail / Google account to back up and restore your progress across
            devices. Existing local progress is merged safely and never overwritten blindly.
          </p>
          <button
            type="button"
            className="btn google-btn"
            disabled={busy}
            onClick={() => void signInWithGoogle(false)}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            {busy ? 'Connecting…' : 'Sign in with Google'}
          </button>
          <p className="google-privacy">
            <ShieldCheck size={13} />
            <span>
              Uses Drive App Data only. <Link to="/privacy">Privacy Policy</Link>
            </span>
          </p>
        </div>
      )}

      {auth.profile && (
        <div className="google-signed-in">
          <div className="google-user-row">
            {auth.profile.picture ? (
              <img
                src={auth.profile.picture}
                alt=""
                width="34"
                height="34"
                referrerPolicy="no-referrer"
                className="google-avatar"
              />
            ) : (
              <span className="google-avatar fallback" aria-hidden="true">
                {auth.profile.name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <div className="google-user-meta">
              <strong>{auth.profile.name}</strong>
              <span>{auth.profile.email}</span>
              <small>Last synced: {formatSynced(auth.lastSyncedAt)}</small>
            </div>
          </div>

          <div className="row">
            {auth.hasToken ? (
              <>
                <button
                  type="button"
                  className="btn primary"
                  disabled={busy}
                  onClick={() => void syncWithGoogle('merge')}
                >
                  <RefreshCw size={14} />
                  {busy ? 'Syncing…' : 'Sync now'}
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={busy}
                  onClick={() => void syncWithGoogle('pull')}
                >
                  <Download size={14} />
                  Restore from Google
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn primary"
                disabled={busy}
                onClick={() => void signInWithGoogle(true)}
              >
                <RefreshCw size={14} />
                {busy ? 'Connecting…' : 'Reconnect Google'}
              </button>
            )}
            <button type="button" className="btn" onClick={signOutGoogle}>
              <LogOut size={14} />
              Sign out
            </button>
          </div>
          <p className="google-privacy">
            <ShieldCheck size={13} />
            <span>
              Saved privately in your Drive App Data folder. Access tokens stay in memory only.{' '}
              <Link to="/privacy">Privacy Policy</Link>
            </span>
          </p>
        </div>
      )}

      {auth.error && (
        <p className="google-msg err" role="alert">
          {auth.error}
        </p>
      )}
      {auth.notice && !auth.error && (
        <p className="google-msg ok" role="status">
          {auth.notice}
        </p>
      )}
    </div>
  )
}
