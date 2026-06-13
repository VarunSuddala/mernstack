import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axiosInstance from "../api/axiosInstance.js";
import MetricCard from "../components/MetricCard.jsx";
import SectionCard from "../components/SectionCard.jsx";

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [batches, setBatches] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const requests = [];
        if (user.role === "student") {
          requests.push(axiosInstance.get("/profile/me"));
        } else {
          requests.push(Promise.resolve({ data: { profile: null } }));
        }
        requests.push(axiosInstance.get("/leaderboard/college"));
        requests.push(axiosInstance.get("/batches"));

        const [profileResponse, leaderboardResponse, batchesResponse] = await Promise.all(requests);
        setProfile(profileResponse.data.profile);
        setLeaderboard(leaderboardResponse.data.leaderboard || []);
        setBatches(batchesResponse.data.batches || []);
      } catch (_error) {
        // Each module page owns its deeper errors; dashboard remains lightweight.
      }
    };

    load();
  }, [user.role]);

  const personalRow = leaderboard.find((row) => row.email === user.email);

  return (
    <div className="stack">
      <section className="hero-banner">
        <div>
          <p className="eyebrow">Placement Portfolio</p>
          <h1>{user.name}</h1>
          <p>
            {user.role === "student"
              ? "Track verified readiness, assessment outcomes, and portfolio strength."
              : "Monitor activity across your operational modules and keep the pipeline moving."}
          </p>
        </div>
        <div className="hero-badge">{user.role}</div>
      </section>

      <div className="metrics-grid">
        <MetricCard
          label="Readiness Score"
          note="Leaderboard driven"
          value={personalRow?.readinessScore ?? "--"}
        />
        <MetricCard label="Points" note="Assessment + profile + training" value={personalRow?.points ?? "--"} />
        <MetricCard label="Assigned Batches" note="Current access scope" value={batches.length} />
        <MetricCard
          label="Resume Status"
          note="Student portfolio"
          value={profile?.resumeUrl ? "Uploaded" : user.role === "student" ? "Pending" : "N/A"}
        />
      </div>

      <SectionCard subtitle="Snapshot" title="Current Focus" wide>
        <div className="feature-grid">
          <div className="feature-card">
            <h3>Assessment readiness</h3>
            <p>Use timed tests to validate knowledge rather than relying on self-reported skills alone.</p>
          </div>
          <div className="feature-card">
            <h3>Training visibility</h3>
            <p>Batch progress is visible across trainers, students, and placement stakeholders.</p>
          </div>
          <div className="feature-card">
            <h3>Verified profiles</h3>
            <p>Resumes, skills, projects, and readiness are aligned on a single profile record.</p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
};

export default Dashboard;
