import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { loginUser } from "../services/authService";
import { IconMail, IconLock, IconEye, IconEyeOff, IconAlertCircle, IconSparkles } from "../components/Icons";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await loginUser(formData);

      // Persist session to localStorage so dashboard retains state on refresh
      if (result) {
        localStorage.setItem("auth_user", JSON.stringify(result));
      }

      navigate("/dashboard", {
        state: { user: result },
      });
    } catch (err) {
      setError(err.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  // Quick Demo Access to explore the dashboard immediately
  const handleDemoLogin = () => {
    const demoUser = {
      id: 9942,
      name: "Alex Morgan",
      email: formData.email || "alex.morgan@nexus.io",
      role: "Lead Systems Architect",
      department: "Platform Engineering",
    };
    localStorage.setItem("auth_user", JSON.stringify(demoUser));
    navigate("/dashboard", { state: { user: demoUser } });
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in with your email and password to access your dashboard."
      footerText="Don't have an account yet?"
      footerLink="/register"
      footerLinkText="Create account"
    >
      <form onSubmit={handleSubmit} className="auth-form-body">
        {error && (
          <div className="alert-box alert-error">
            <IconAlertCircle size={18} className="alert-icon" />
            <span>{error}</span>
          </div>
        )}

        <div className="input-group-modern">
          <label htmlFor="login-email">Email Address</label>
          <div className="input-field-wrapper">
            <span className="input-icon-box">
              <IconMail size={18} />
            </span>
            <input
              id="login-email"
              type="email"
              name="email"
              placeholder="name@company.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div className="input-group-modern">
          <div className="label-with-link">
            <label htmlFor="login-password">Password</label>
            <a href="#forgot" onClick={(e) => { e.preventDefault(); alert("Please contact your administrator or register a new account."); }} className="forgot-link">
              Forgot password?
            </a>
          </div>
          <div className="input-field-wrapper">
            <span className="input-icon-box">
              <IconLock size={18} />
            </span>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
            </button>
          </div>
        </div>

        <div className="form-options-row">
          <label className="checkbox-container">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span className="checkmark-custom"></span>
            <span className="checkbox-text">Remember this device for 30 days</span>
          </label>
        </div>

        <button className="auth-primary-btn" type="submit" disabled={loading}>
          {loading ? (
            <span className="btn-loading-content">
              <span className="spinner-ring"></span>
              Authenticating...
            </span>
          ) : (
            <span>Sign In to Dashboard &rarr;</span>
          )}
        </button>

        <div className="auth-divider">
          <span>or test frontend directly</span>
        </div>

        <button
          type="button"
          onClick={handleDemoLogin}
          className="demo-access-btn"
        >
          <IconSparkles size={16} />
          <span>Quick Demo Dashboard Access</span>
        </button>
      </form>
    </AuthLayout>
  );
}

export default Login;