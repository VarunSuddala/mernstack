import { Link } from "react-router-dom";

const Landing = () => (
  <main className="landing-page">
    <section className="hero-grid">
      <div className="hero-copy">
        <p className="eyebrow">Campus Placement Readiness Platform</p>
        <h1>TalentBridge turns placement prep into measurable progress.</h1>
        <p className="hero-text">
          Colleges track employability, trainers mark progress, students build verified readiness,
          and recruiters screen beyond self-reported resumes.
        </p>
        <div className="hero-actions">
          <Link className="primary-link" to="/register">
            Start Phase 1 MVP
          </Link>
          <Link className="secondary-link" to="/login">
            Sign in
          </Link>
        </div>
      </div>
      <div className="hero-panel">
        <div className="hero-stat">
          <span>Readiness</span>
          <strong>87/100</strong>
        </div>
        <div className="hero-stat">
          <span>Assessment Completion</span>
          <strong>92%</strong>
        </div>
        <div className="hero-stat">
          <span>Batch Progress</span>
          <strong>6 / 8 Topics</strong>
        </div>
      </div>
    </section>
  </main>
);

export default Landing;
