import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  PawPrint,
  User,
  AtSign,
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Register() {
  const { register, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.full_name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!/^[a-zA-Z0-9_]{3,50}$/.test(form.username)) {
      setError(
        "Username must contain 3–50 letters, numbers or underscores."
      );
      return;
    }

    if (
      form.password.length < 8 ||
      !/[A-Z]/.test(form.password) ||
      !/[a-z]/.test(form.password) ||
      !/[0-9]/.test(form.password)
    ) {
      setError(
        "Password must contain at least 8 characters, including uppercase, lowercase and a number."
      );
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      await register({
        full_name: form.full_name.trim(),
        username: form.username.trim().toLowerCase(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      navigate("/login", { replace: true });
    } catch (err) {
      const detail = err.response?.data?.detail;

      if (typeof detail === "string") {
        setError(detail);
      } else if (Array.isArray(detail)) {
        setError(
          detail.map((item) => item.msg).join(". ")
        );
      } else {
        setError(
          "Registration failed. Please try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="auth-loading">
        Loading NeuralPet...
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <main className="auth-page">
      <div className="auth-intro">
        <div className="auth-brand">
          <PawPrint size={38} />
          <span>NeuralPet</span>
        </div>

        <h1>
          Your new best friend
          <br />
          is waiting.
        </h1>

        <p>
          Begin a journey of companionship, learning
          and responsible pet ownership with your
          intelligent virtual companion.
        </p>

        <div className="auth-features">
          <span>Adopt your virtual pet</span>
          <span>Teach commands with AI</span>
          <span>Learn responsible pet care</span>
          <span>Build a lasting bond</span>
        </div>
      </div>

      <div className="auth-card">
        <div className="auth-card-icon">
          <PawPrint size={32} />
        </div>

        <h2>Create your account</h2>

        <p>Start your NeuralPet journey today.</p>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="full_name">Full name</label>

            <div className="auth-input">
              <User size={19} />

              <input
                id="full_name"
                name="full_name"
                type="text"
                placeholder="Enter your full name"
                value={form.full_name}
                onChange={handleChange}
                autoComplete="name"
                maxLength={100}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="username">Username</label>

            <div className="auth-input">
              <AtSign size={19} />

              <input
                id="username"
                name="username"
                type="text"
                placeholder="Choose a username"
                value={form.username}
                onChange={handleChange}
                autoComplete="username"
                maxLength={50}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="email">Email address</label>

            <div className="auth-input">
              <Mail size={19} />

              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                maxLength={150}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>

            <div className="auth-input">
              <Lock size={19} />

              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                required
              />

              <button
                type="button"
                className="password-toggle"
                aria-label={
                  showPassword
                    ? "Hide passwords"
                    : "Show passwords"
                }
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            <small className="password-hint">
              Minimum 8 characters, uppercase,
              lowercase and a number.
            </small>
          </div>

          <div className="auth-field">
            <label htmlFor="confirmPassword">
              Confirm password
            </label>

            <div className="auth-input">
              <Lock size={19} />

              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Confirm your password"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={submitting}
          >
            {submitting
              ? "Creating account..."
              : "Create Account"}
          </button>
        </form>

        <div className="auth-switch">
          Already have an account?{" "}
          <Link to="/login">Sign in</Link>
        </div>
      </div>
    </main>
  );
}

export default Register;