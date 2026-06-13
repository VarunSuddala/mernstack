import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance.js";
import { setCredentials } from "../store/store.js";

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const { data } = await axiosInstance.post("/auth/register", form);
      dispatch(
        setCredentials({
          user: data.user,
          accessToken: data.tokens.accessToken,
        }),
      );
      localStorage.setItem("tb_refresh_token", data.tokens.refreshToken);
      navigate("/dashboard");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <p className="eyebrow">Phase 1 Onboarding</p>
        <h1>Register</h1>
        <p>Create a role-specific account and start building verified placement readiness data.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Name
            <input name="name" onChange={handleChange} type="text" value={form.name} />
          </label>
          <label>
            Email
            <input name="email" onChange={handleChange} type="email" value={form.email} />
          </label>
          <label>
            Password
            <input name="password" onChange={handleChange} type="password" value={form.password} />
          </label>
          <label>
            Role
            <select name="role" onChange={handleChange} value={form.role}>
              <option value="student">Student</option>
              <option value="recruiter">Recruiter</option>
            </select>
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button disabled={isSubmitting} type="submit">
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p>
          Already registered? <Link to="/login">Sign in</Link>.
        </p>
      </section>
    </main>
  );
};

export default Register;
