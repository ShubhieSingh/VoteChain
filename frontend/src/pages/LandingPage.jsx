import { Link } from 'react-router-dom';

const featureGroups = [
  {
    title: 'Election control that scales',
    items: [
      'Create and manage multiple elections independently.',
      'Activate or pause elections without redeploying anything.',
      'Track candidate assignment per election with clear metadata.',
    ],
  },
  {
    title: 'A better voter experience',
    items: [
      'Voters can cast one vote per election, not one vote forever.',
      'Ballot screens group candidates by election and show live eligibility.',
      'Profile and transaction history stay focused on the current user.',
    ],
  },
  {
    title: 'Transparent operations',
    items: [
      'Blockchain-backed vote submissions through a backend relayer.',
      'Audit-friendly transaction tracking for voters and admins.',
      'Role-aware dashboards for admins, voters, and election staff.',
    ],
  },
];

function LandingPage() {
  return (
    <main className="landing-shell">
      <header className="landing-nav">
        <Link to="/" className="landing-brand">
          <strong>VoteChain</strong>
          <span>Blockchain e-voting</span>
        </Link>

        <div className="landing-nav-cta">
          <Link to="/login" className="secondary-btn">Sign in</Link>
          <Link to="/register" className="primary-btn">Get started</Link>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <h1>Run modern elections with confidence.</h1>
          <p className="hero-lead">
            VoteChain combines public-facing clarity, administrative control, and blockchain-backed auditability in one
            system designed for real election operations.
          </p>

          <div className="landing-actions">
            <Link to="/login" className="primary-btn">Get started</Link>
          </div>

          <div className="editor-preview">
            <div className="editor-topbar">
              <div className="editor-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className="editor-title">VoteChain / dashboard preview</div>
              <div className="page-indicator">Live</div>
            </div>

            <div className="editor-body">
              <aside className="editor-sidebar" aria-label="Preview sections">
                <div className="sidebar-item active">Overview</div>
                <div className="sidebar-item">Elections</div>
                <div className="sidebar-item">Candidates</div>
                <div className="sidebar-item">Voters</div>
                <div className="sidebar-item">Transactions</div>
              </aside>

              <div className="editor-pane">
                <p className="eyebrow">Interface preview</p>
                <h3>Clear navigation. Strong hierarchy. Full control.</h3>
                <div className="preview-grid">
                  <article className="preview-card">
                    <strong>Admin dashboard</strong>
                    <span>Create elections, manage candidates, and review vote records from one place.</span>
                  </article>
                  <article className="preview-card">
                    <strong>Voter workspace</strong>
                    <span>Vote only where eligible and revisit transaction history without clutter.</span>
                  </article>
                </div>
                <div className="preview-callout">
                  One platform, two roles, and a crisp layout that keeps the product feel professional.
                  <small>The visual language stays consistent across the landing page, login flow, and dashboard.</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-section" id="features">
        <div className="section-heading">
          <p className="eyebrow">Core features</p>
          <h2>Everything a production voting platform needs.</h2>
        </div>

        <div className="feature-grid">
          {featureGroups.map((group) => (
            <article key={group.title} className="feature-card">
              <h3>{group.title}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section split-section" id="admins">
        <div>
          <p className="eyebrow">For admins</p>
          <h2>Control elections without exposing unnecessary complexity.</h2>
          <p className="section-copy">
            Create elections, add candidates, upload candidate photos and symbols, view users by election vote status,
            and inspect transactions from one centralized dashboard.
          </p>
        </div>

        <div id="voters">
          <p className="eyebrow">For voters</p>
          <h2>A cleaner ballot with clearer trust signals.</h2>
          <p className="section-copy">
            Voters see active elections, candidate groups, vote history, and profile details in one place. The result is
            less confusion and a smoother sign-in-to-vote flow.
          </p>
        </div>
      </section>
    </main>
  );
}

export default LandingPage;
