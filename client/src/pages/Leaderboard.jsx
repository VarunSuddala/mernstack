import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axiosInstance from "../api/axiosInstance.js";
import EmptyState from "../components/EmptyState.jsx";
import SectionCard from "../components/SectionCard.jsx";

const Leaderboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [scope, setScope] = useState("college");
  const [rows, setRows] = useState([]);
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState("");
  const [department, setDepartment] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const requests = [axiosInstance.get("/batches")];
        if (user.role === "student") {
          requests.push(axiosInstance.get("/profile/me"));
        }
        const [batchResponse, profileResponse] = await Promise.all(requests);
        setBatches(batchResponse.data.batches);
        if (batchResponse.data.batches[0]?._id) {
          setSelectedBatch(batchResponse.data.batches[0]._id);
        }
        if (profileResponse?.data?.profile?.department) {
          setDepartment(profileResponse.data.profile.department);
        }
      } catch (_error) {
        setBatches([]);
      }
    };

    bootstrap();
  }, [user.role]);

  useEffect(() => {
    const loadLeaderboard = async () => {
      setError("");
      try {
        let url = "/leaderboard/college";
        if (scope === "department") {
          if (!department.trim()) {
            setRows([]);
            return;
          }
          const query = department ? `?department=${encodeURIComponent(department)}` : "";
          url = `/leaderboard/department${query}`;
        }
        if (scope === "batch" && selectedBatch) url = `/leaderboard/batch/${selectedBatch}`;
        const { data } = await axiosInstance.get(url);
        setRows(data.leaderboard || []);
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Failed to load leaderboard");
      }
    };

    loadLeaderboard();
  }, [department, scope, selectedBatch]);

  return (
    <SectionCard
      subtitle="Rankings"
      title="Leaderboard"
      wide
      actions={
        <div className="toolbar">
          <select onChange={(event) => setScope(event.target.value)} value={scope}>
            <option value="college">College</option>
            <option value="department">Department</option>
            <option value="batch">Batch</option>
          </select>
          {scope === "batch" ? (
            <select onChange={(event) => setSelectedBatch(event.target.value)} value={selectedBatch}>
              {batches.map((batch) => (
                <option key={batch._id} value={batch._id}>
                  {batch.name}
                </option>
              ))}
            </select>
          ) : null}
          {scope === "department" ? (
            <input
              onChange={(event) => setDepartment(event.target.value)}
              placeholder="Department name"
              value={department}
            />
          ) : null}
        </div>
      }
    >
      {error ? <p className="form-error">{error}</p> : null}
      {!rows.length ? (
        <EmptyState title="No ranking data yet" description="Complete assessments and training to populate the leaderboard." />
      ) : (
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Name</th>
                <th>Readiness</th>
                <th>Points</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.studentId}>
                  <td>#{row.rank}</td>
                  <td>{row.name}</td>
                  <td>{row.readinessScore}</td>
                  <td>{row.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
};

export default Leaderboard;
