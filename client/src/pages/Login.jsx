import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance.js";
import { setCredentials } from "../store/store.js";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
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
      const { data } = await axiosInstance.post("/auth/login", form);
      dispatch(
        setCredentials({
          user: data.user,
          accessToken: data.tokens.accessToken,
        }),
      );
      localStorage.setItem("tb_refresh_token", data.tokens.refreshToken);
      navigate(data.user.role === "tpo" || data.user.role === "admin" ? "/tpo" : "/dashboard");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <p className="eyebrow">Phase 1 Access</p>
        <h1>Login</h1>
        <p>Sign in as student, trainer, TPO, recruiter, or admin to enter the readiness workspace.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input name="email" onChange={handleChange} type="email" value={form.email} />
          </label>
          <label>
            Password
            <input name="password" onChange={handleChange} type="password" value={form.password} />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button disabled={isSubmitting} type="submit">
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p>
          New here? <Link to="/register">Create an account</Link>.
        </p>
      </section>
    </main>
  );
};

export default Login;
