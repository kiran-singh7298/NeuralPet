import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { PawPrint, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);

      navigate("/dashboard", { replace: true });
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to login. Please check your details and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="auth-loading">Loading NeuralPet...</div>;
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

        <h1>A little companion.<br />A lifelong connection.</h1>

        <p>
          Adopt, nurture and train your intelligent virtual
          companion. Watch your pet learn and grow with you.
        </p>

        <div className="auth-features">
          <span>AI-powered learning</span>
          <span>Interactive pet care</span>
          <span>Meaningful companionship</span>
        </div>
      </div>

      <div className="auth-card">
        <div className="auth-card-icon">
          <PawPrint size={32} />
        </div>

        <h2>Welcome back!</h2>

        <p>Your little companion is waiting for you.</p>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="email">Email address</label>

            <div className="auth-input">
              <Mail size={19} />

              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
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
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="auth-switch">
          New to NeuralPet?{" "}
          <Link to="/register">Create an account</Link>
        </div>
      </div>
    </main>
  );
}

export default Login;