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

const highlights = [
  'Appwrite-hosted frontend',
  'Appwrite Storage for media',
  'Railway backend deployment',
  'MongoDB Atlas data layer',
  'Ethereum / Ethers vote relay',
  'Per-election vote enforcement',
];

function LandingPage() {
  return (
    <main className="landing-shell">
      <section className="landing-hero">
        <div className="landing-copy">
          <p className="eyebrow">Blockchain voting, refined</p>
          <h1>VoteChain brings election administration, voter trust, and auditability into one system.</h1>
          <p className="hero-lead">
            Run multiple elections, manage candidates with photos and party symbols, enforce one vote per election,
            and keep every important action visible for admins and voters.
          </p>

          <div className="landing-actions">
            <Link to="/login" className="primary-btn">Sign in</Link>
            <Link to="/register" className="secondary-btn">Create account</Link>
          </div>

          <div className="landing-highlights">
            {highlights.map((item) => (
              <span key={item} className="landing-pill">{item}</span>
            ))}
          </div>
        </div>

        <div className="landing-metric-card">
          <p className="metric-kicker">Why it stands out</p>
          <div className="metric-stack">
            <div>
              <strong>Election-scoped voting</strong>
              <span>One voter can vote once in each election, not just once globally.</span>
            </div>
            <div>
              <strong>Modern media workflow</strong>
              <span>Candidate photos and party symbols are compressed and stored in Appwrite.</span>
            </div>
            <div>
              <strong>Deployment-ready</strong>
              <span>Frontend on Appwrite Sites, backend on Railway, data on MongoDB Atlas.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-section">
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

      <section className="landing-section split-section">
        <div>
          <p className="eyebrow">For admins</p>
          <h2>Control elections without exposing unnecessary complexity.</h2>
          <p className="section-copy">
            Create elections, add candidates, upload candidate photos and symbols, view users by election vote status,
            and inspect transactions from one centralized dashboard.
          </p>
        </div>

        <div>
          <p className="eyebrow">For voters</p>
          <h2>A cleaner ballot with clearer trust signals.</h2>
          <p className="section-copy">
            Voters see active elections, candidate groups, vote history, and profile details in one place. The result is
            less confusion and a smoother sign-in-to-vote flow.
          </p>
        </div>
      </section>

      <section className="landing-section cta-band">
        <div>
          <p className="eyebrow">Start now</p>
          <h2>Launch the platform and sign in as admin or voter.</h2>
        </div>
        <div className="landing-actions">
          <Link to="/login" className="primary-btn">Go to login</Link>
          <Link to="/register" className="secondary-btn">Register</Link>
        </div>
      </section>
    </main>
  );
}

export default LandingPage;
