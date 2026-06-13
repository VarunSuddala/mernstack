import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axiosInstance from "../api/axiosInstance.js";
import EmptyState from "../components/EmptyState.jsx";
import SectionCard from "../components/SectionCard.jsx";

const Training = () => {
  const { user } = useSelector((state) => state.auth);
  const [batches, setBatches] = useState([]);
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [training, setTraining] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const loadBatches = async () => {
    try {
      const { data } = await axiosInstance.get("/batches");
      setBatches(data.batches);
      if (!selectedBatchId && data.batches[0]?._id) {
        setSelectedBatchId(data.batches[0]._id);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load batches");
    }
  };

  useEffect(() => {
    loadBatches();
  }, []);

  useEffect(() => {
    const loadTraining = async () => {
      if (!selectedBatchId) return;

      try {
        const { data } = await axiosInstance.get(`/training/${selectedBatchId}`);
        setTraining(data);
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Failed to load training progress");
      }
    };

    loadTraining();
  }, [selectedBatchId]);

  const markTopic = async (topic) => {
    try {
      await axiosInstance.post(`/training/${selectedBatchId}/topics`, { topic });
      setStatus("Topic marked complete");
      const { data } = await axiosInstance.get(`/training/${selectedBatchId}`);
      setTraining(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to mark topic");
    }
  };

  const unmarkTopic = async (id) => {
    try {
      await axiosInstance.delete(`/training/${selectedBatchId}/topics/${id}`);
      setStatus("Topic unmarked");
      const { data } = await axiosInstance.get(`/training/${selectedBatchId}`);
      setTraining(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to unmark topic");
    }
  };

  return (
    <div className="stack">
      <SectionCard subtitle="Delivery" title="Training Progress" actions={
        <select onChange={(event) => setSelectedBatchId(event.target.value)} value={selectedBatchId}>
          <option value="">Select batch</option>
          {batches.map((batch) => (
            <option key={batch._id} value={batch._id}>
              {batch.name}
            </option>
          ))}
        </select>
      }>
        {error ? <p className="form-error">{error}</p> : null}
        {status ? <p className="form-success">{status}</p> : null}
        {!training ? (
          <EmptyState title="No batch selected" description="Choose a batch to view its topic completion." />
        ) : (
          <>
            <div className="progress-strip">
              <strong>{training.batch.name}</strong>
              <span>{training.progressPercentage}% complete</span>
            </div>
            <div className="topic-grid">
              {training.topicStatus.map((item) => (
                <article className={`topic-card ${item.status}`} key={item.topic}>
                  <h3>{item.topic}</h3>
                  <p>{item.status === "completed" ? "Completed" : "Pending"}</p>
                  {user.role === "trainer" || user.role === "admin" ? (
                    item.status === "completed" ? (
                      <button onClick={() => unmarkTopic(item.id)} type="button">
                        Unmark
                      </button>
                    ) : (
                      <button onClick={() => markTopic(item.topic)} type="button">
                        Mark complete
                      </button>
                    )
                  ) : null}
                </article>
              ))}
            </div>
          </>
        )}
      </SectionCard>
    </div>
  );
};

export default Training;
