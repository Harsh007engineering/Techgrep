import { Link } from 'react-router-dom'
import { ArrowLeft, ShieldCheck } from 'lucide-react'

export default function PrivacyPage() {
  return (
    <main className="wrap inner privacy-doc">
      <Link className="crumb" to="/">
        <ArrowLeft />
        Back to Home
      </Link>
      <div className="eyebrow">
        <ShieldCheck size={16} />
        Privacy &amp; Data Policy
      </div>
      <h1>Privacy Policy</h1>
      <p className="lead">
        Techgrep (<code>techgrep.vercel.app</code>) is a local-first web development learning
        platform. You can read every tutorial, handbook topic, and run code examples without signing
        in or creating an account.
      </p>
      <p className="privacy-updated">Last updated: January 1, 2027</p>

      <section>
        <h2>1. Data Stored Locally in Your Browser</h2>
        <p>
          When you study on Techgrep without signing in, your learning progress—completed days and
          handbook topics, bookmarks, quiz answers, task checklists, chosen theme mode (Light, Dark,
          or Reading), reading text size, and code editor edits—is stored strictly inside your
          browser&rsquo;s <code>localStorage</code>. You can export or restore this data as a JSON
          backup anytime from your workspace menu.
        </p>
      </section>

      <section>
        <h2>2. Optional Google / Gmail Sign-In &amp; Drive Sync</h2>
        <p>
          Signing in with Google is completely optional. Techgrep does not operate a backend
          database or store your progress on our own servers. When you click{' '}
          <strong>Sign in with Google</strong>, Techgrep uses Google Identity Services (OAuth 2.0)
          directly in your browser to request these non-sensitive scopes:
        </p>
        <ul>
          <li>
            <code>openid</code>, <code>email</code>, and <code>profile</code> — used only to display
            your name, email address, and profile avatar in the workspace menu so you know which
            account is connected.
          </li>
          <li>
            <code>https://www.googleapis.com/auth/drive.appdata</code> — used only to save and read
            a single progress snapshot (<code>techgrep-progress-v1.json</code>) inside your hidden
            Google Drive Application Data folder. Techgrep cannot see, open, edit, or delete any
            visible files in your Google Drive.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. How Data Is Stored &amp; Protected</h2>
        <ul>
          <li>
            <strong>In-memory access tokens:</strong> Your Google OAuth access token is kept only in
            browser memory for the active session (~1 hour) and is never written to{' '}
            <code>localStorage</code> or transmitted to any Techgrep server.
          </li>
          <li>
            <strong>Local display metadata:</strong> Your display name, email address, avatar URL,
            hidden Drive file ID, and last-synced timestamp are cached in <code>localStorage</code>{' '}
            solely to render the account panel across visits.
          </li>
          <li>
            <strong>Direct HTTPS communication:</strong> Progress sync communicates directly between
            your browser and Google&rsquo;s official APIs over HTTPS.
          </li>
          <li>
            <strong>Code execution sandbox:</strong> Interactive HTML, CSS, JavaScript, Node.js, and
            MongoDB examples run locally inside isolated browser sandboxes and Web Workers. Code you
            edit is not uploaded to a backend server.
          </li>
        </ul>
      </section>

      <section>
        <h2>4. Sharing, Selling, &amp; Limited Use</h2>
        <p>
          Techgrep does <strong>not</strong> sell, rent, trade, or share your Google user data with
          third parties, does <strong>not</strong> display ads or run third-party tracking
          analytics, and does <strong>not</strong> use your data to train AI or machine-learning
          models.
        </p>
        <p>
          Techgrep&rsquo;s use and transfer to any other app of information received from Google
          APIs will adhere to the{' '}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            target="_blank"
            rel="noreferrer"
          >
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements.
        </p>
      </section>

      <section>
        <h2>5. Managing, Revoking, or Deleting Your Data</h2>
        <ul>
          <li>
            <strong>Sign out:</strong> Open your avatar in the header and click{' '}
            <strong>Sign out</strong> to revoke the active session token immediately.
          </li>
          <li>
            <strong>Revoke Google access:</strong> Visit{' '}
            <a
              href="https://myaccount.google.com/permissions"
              target="_blank"
              rel="noreferrer"
            >
              myaccount.google.com/permissions
            </a>{' '}
            and remove <strong>Techgrep</strong>.
          </li>
          <li>
            <strong>Delete synced Drive data:</strong> In Google Drive, go to{' '}
            <strong>Settings &rarr; Manage apps &rarr; Techgrep &rarr; Options &rarr; Delete hidden app data</strong>.
          </li>
          <li>
            <strong>Delete local browser data:</strong> Clear site data for{' '}
            <code>techgrep.vercel.app</code> in your browser settings.
          </li>
        </ul>
      </section>

      <section>
        <h2>6. Contact</h2>
        <p>
          For privacy questions or data inquiries, contact{' '}
          <a href="mailto:harshrathore.77924@gmail.com">harshrathore.77924@gmail.com</a>.
        </p>
      </section>
    </main>
  )
}
