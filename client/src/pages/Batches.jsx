import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axiosInstance from "../api/axiosInstance.js";
import EmptyState from "../components/EmptyState.jsx";
import SectionCard from "../components/SectionCard.jsx";

const initialForm = {
  name: "",
  track: "DSA",
  trainerId: "",
  department: "",
  description: "",
};

const Batches = () => {
  const { user } = useSelector((state) => state.auth);
  const [batches, setBatches] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [studentInputs, setStudentInputs] = useState({});
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const loadBatches = async () => {
    try {
      const { data } = await axiosInstance.get("/batches");
      setBatches(data.batches);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load batches");
    }
  };

  useEffect(() => {
    loadBatches();
  }, []);

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("");

    try {
      await axiosInstance.post("/batches", form);
      setForm(initialForm);
      setStatus("Batch created");
      loadBatches();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to create batch");
    }
  };

  const handleAddStudent = async (batchId) => {
    const studentId = studentInputs[batchId];
    if (!studentId) return;

    try {
      await axiosInstance.post(`/batches/${batchId}/students`, { studentId });
      setStudentInputs((current) => ({ ...current, [batchId]: "" }));
      setStatus("Student added to batch");
      loadBatches();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to add student");
    }
  };

  return (
    <div className="stack">
      {user.role === "tpo" || user.role === "admin" ? (
        <SectionCard subtitle="Management" title="Create Batch">
          <form className="form-grid" onSubmit={handleCreate}>
            <label>
              Batch Name
              <input
                name="name"
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                value={form.name}
              />
            </label>
            <label>
              Track
              <select
                name="track"
                onChange={(event) => setForm((current) => ({ ...current, track: event.target.value }))}
                value={form.track}
              >
                <option value="DSA">DSA</option>
                <option value="Aptitude">Aptitude</option>
                <option value="Technical">Technical</option>
                <option value="FullStack">FullStack</option>
              </select>
            </label>
            <label>
              Trainer ID
              <input
                name="trainerId"
                onChange={(event) =>
                  setForm((current) => ({ ...current, trainerId: event.target.value }))
                }
                value={form.trainerId}
              />
            </label>
            <label>
              Department
              <input
                name="department"
                onChange={(event) =>
                  setForm((current) => ({ ...current, department: event.target.value }))
                }
                value={form.department}
              />
            </label>
            <label className="span-2">
              Description
              <textarea
                name="description"
                onChange={(event) =>
                  setForm((current) => ({ ...current, description: event.target.value }))
                }
                rows="3"
                value={form.description}
              />
            </label>
            <button className="span-2" type="submit">
              Create batch
            </button>
          </form>
        </SectionCard>
      ) : null}

      {error ? <p className="form-error">{error}</p> : null}
      {status ? <p className="form-success">{status}</p> : null}

      <SectionCard subtitle="Operations" title="Active Batches" wide>
        {!batches.length ? (
          <EmptyState title="No batches yet" description="Create a batch or wait for one to be assigned." />
        ) : (
          <div className="list-grid">
            {batches.map((batch) => (
              <article className="list-card" key={batch._id}>
                <div className="list-card-head">
                  <div>
                    <h3>{batch.name}</h3>
                    <p>{batch.track}</p>
                  </div>
                  <span className="tag">{batch.department || "General"}</span>
                </div>
                <p>{batch.description || "No description added yet."}</p>
                <div className="meta-grid">
                  <span>Trainer: {batch.trainerId?.name || "Unassigned"}</span>
                  <span>Students: {batch.students?.length || 0}</span>
                </div>
                {user.role === "tpo" || user.role === "admin" ? (
                  <div className="inline-form">
                    <input
                      onChange={(event) =>
                        setStudentInputs((current) => ({
                          ...current,
                          [batch._id]: event.target.value,
                        }))
                      }
                      placeholder="Student user ID"
                      value={studentInputs[batch._id] || ""}
                    />
                    <button onClick={() => handleAddStudent(batch._id)} type="button">
                      Add student
                    </button>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
};

export default Batches;
