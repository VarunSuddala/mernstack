import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axiosInstance from "../api/axiosInstance.js";
import EmptyState from "../components/EmptyState.jsx";
import SectionCard from "../components/SectionCard.jsx";

const createQuestion = () => ({
  questionText: "",
  options: ["", "", "", ""],
  correctAnswer: "",
  marks: 1,
  difficulty: "Medium",
});

const Assessments = () => {
  const { user } = useSelector((state) => state.auth);
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    category: "DSA",
    difficulty: "Medium",
    duration: 30,
    totalMarks: 10,
    instructions: "",
    unlockedFor: "",
    questions: [createQuestion()],
  });

  const loadAssessments = async () => {
    try {
      const { data } = await axiosInstance.get("/assessments");
      setAssessments(data.assessments);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load assessments");
    }
  };

  useEffect(() => {
    loadAssessments();
  }, []);

  const openAssessment = async (id) => {
    try {
      const { data } = await axiosInstance.get(`/assessments/${id}`);
      setSelectedAssessment(data.assessment);
      setSelectedQuestions(data.questions);
      setAnswers({});
      setResult(null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load assessment");
    }
  };

  const handleAttempt = async (event) => {
    event.preventDefault();

    try {
      const payload = Object.entries(answers).map(([questionId, selectedAnswer]) => ({
        questionId,
        selectedAnswer,
      }));
      const { data } = await axiosInstance.post(`/assessments/${selectedAssessment._id}/attempt`, {
        answers: payload,
      });
      setResult(data.summary);
      setStatus("Assessment submitted");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to submit assessment");
    }
  };

  const updateQuestion = (index, field, value) => {
    setForm((current) => {
      const next = [...current.questions];
      next[index] = { ...next[index], [field]: value };
      return { ...current, questions: next };
    });
  };

  const updateOption = (questionIndex, optionIndex, value) => {
    setForm((current) => {
      const next = [...current.questions];
      const options = [...next[questionIndex].options];
      options[optionIndex] = value;
      next[questionIndex] = { ...next[questionIndex], options };
      return { ...current, questions: next };
    });
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("");

    try {
      await axiosInstance.post("/assessments", {
        ...form,
        unlockedFor: form.unlockedFor
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
      });
      setStatus("Assessment created");
      setForm({
        title: "",
        category: "DSA",
        difficulty: "Medium",
        duration: 30,
        totalMarks: 10,
        instructions: "",
        unlockedFor: "",
        questions: [createQuestion()],
      });
      loadAssessments();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to create assessment");
    }
  };

  return (
    <div className="stack">
      {user.role === "admin" ? (
        <SectionCard subtitle="Authoring" title="Create Assessment" wide>
          <form className="form-grid" onSubmit={handleCreate}>
            <label>
              Title
              <input
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                value={form.title}
              />
            </label>
            <label>
              Category
              <select
                onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
                value={form.category}
              >
                <option value="DSA">DSA</option>
                <option value="Aptitude">Aptitude</option>
                <option value="Technical">Technical</option>
                <option value="FullStack">FullStack</option>
              </select>
            </label>
            <label>
              Difficulty
              <select
                onChange={(event) => setForm((current) => ({ ...current, difficulty: event.target.value }))}
                value={form.difficulty}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </label>
            <label>
              Duration (minutes)
              <input
                onChange={(event) => setForm((current) => ({ ...current, duration: Number(event.target.value) }))}
                type="number"
                value={form.duration}
              />
            </label>
            <label>
              Total Marks
              <input
                onChange={(event) =>
                  setForm((current) => ({ ...current, totalMarks: Number(event.target.value) }))
                }
                type="number"
                value={form.totalMarks}
              />
            </label>
            <label className="span-2">
              Batch IDs to Unlock For
              <input
                onChange={(event) =>
                  setForm((current) => ({ ...current, unlockedFor: event.target.value }))
                }
                placeholder="batchId1, batchId2"
                value={form.unlockedFor}
              />
            </label>
            <label className="span-2">
              Instructions
              <textarea
                onChange={(event) =>
                  setForm((current) => ({ ...current, instructions: event.target.value }))
                }
                rows="3"
                value={form.instructions}
              />
            </label>
            <div className="span-2 stack">
              {form.questions.map((question, index) => (
                <div className="question-builder" key={index}>
                  <label>
                    Question Text
                    <input
                      onChange={(event) => updateQuestion(index, "questionText", event.target.value)}
                      value={question.questionText}
                    />
                  </label>
                  <div className="option-grid">
                    {question.options.map((option, optionIndex) => (
                      <label key={optionIndex}>
                        Option {optionIndex + 1}
                        <input
                          onChange={(event) => updateOption(index, optionIndex, event.target.value)}
                          value={option}
                        />
                      </label>
                    ))}
                  </div>
                  <label>
                    Correct Answer
                    <input
                      onChange={(event) => updateQuestion(index, "correctAnswer", event.target.value)}
                      value={question.correctAnswer}
                    />
                  </label>
                </div>
              ))}
              <button
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    questions: [...current.questions, createQuestion()],
                  }))
                }
                type="button"
              >
                Add question
              </button>
            </div>
            <button className="span-2" type="submit">
              Create assessment
            </button>
          </form>
        </SectionCard>
      ) : null}

      {error ? <p className="form-error">{error}</p> : null}
      {status ? <p className="form-success">{status}</p> : null}

      <SectionCard subtitle="Testing" title="Assessment Library" wide>
        {!assessments.length ? (
          <EmptyState title="No assessments available" description="Create an assessment or unlock one for your batch." />
        ) : (
          <div className="list-grid">
            {assessments.map((assessment) => (
              <article className="list-card" key={assessment._id}>
                <div className="list-card-head">
                  <div>
                    <h3>{assessment.title}</h3>
                    <p>
                      {assessment.category} · {assessment.difficulty}
                    </p>
                  </div>
                  <button onClick={() => openAssessment(assessment._id)} type="button">
                    Open
                  </button>
                </div>
                <div className="meta-grid">
                  <span>{assessment.duration} min</span>
                  <span>{assessment.totalMarks} marks</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </SectionCard>

      {selectedAssessment ? (
        <SectionCard subtitle="Attempt" title={selectedAssessment.title} wide>
          <p>{selectedAssessment.instructions || "Read each question carefully before submitting."}</p>
          {user.role === "student" ? (
            <form className="stack" onSubmit={handleAttempt}>
              {selectedQuestions.map((question, index) => (
                <div className="question-card" key={question._id}>
                  <h3>
                    {index + 1}. {question.questionText}
                  </h3>
                  <div className="option-stack">
                    {question.options.map((option) => (
                      <label className="radio-row" key={option}>
                        <input
                          checked={answers[question._id] === option}
                          name={question._id}
                          onChange={() =>
                            setAnswers((current) => ({
                              ...current,
                              [question._id]: option,
                            }))
                          }
                          type="radio"
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <button type="submit">Submit assessment</button>
            </form>
          ) : (
            <div className="stack">
              {selectedQuestions.map((question, index) => (
                <div className="question-card" key={question._id}>
                  <h3>
                    {index + 1}. {question.questionText}
                  </h3>
                  <p>Correct Answer: {question.correctAnswer}</p>
                </div>
              ))}
            </div>
          )}
          {result ? (
            <div className="result-banner">
              <strong>
                Score: {result.score} / {result.totalMarks}
              </strong>
              <span>{result.percentage}%</span>
              <span>Rank #{result.rank}</span>
            </div>
          ) : null}
        </SectionCard>
      ) : null}
    </div>
  );
};

export default Assessments;
