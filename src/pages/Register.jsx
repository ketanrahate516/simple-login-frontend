import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { registerUser } from "../services/authService";
import { IconUser, IconMail, IconLock, IconEye, IconEyeOff, IconAlertCircle, IconCheckCircle } from "../components/Icons";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(true);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Password strength calculator
  const passwordStrength = useMemo(() => {
    const pwd = formData.password;
    if (!pwd) return { score: 0, label: "Too empty", color: "#94a3b8" };
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 1) return { score: 25, label: "Weak", color: "#f43f5e" };
    if (score === 2) return { score: 50, label: "Fair", color: "#f59e0b" };
    if (score === 3) return { score: 75, label: "Good", color: "#3b82f6" };
    return { score: 100, label: "Strong", color: "#10b981" };
  }, [formData.password]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!agreedToTerms) {
      setError("Please accept the terms of service to create your account.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match. Please verify both fields.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);

    try {
      const result = await registerUser({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      setMessage(result.message || "Account created successfully! Redirecting to sign in...");

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err) {
      setError(err.message || "Registration failed. Please check your data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create account"
      subtitle="Join thousands of teams managing their enterprise data with Nexus."
      footerText="Already have an account?"
      footerLink="/login"
      footerLinkText="Sign in"
    >
      <form onSubmit={handleSubmit} className="auth-form-body">
        {error && (
          <div className="alert-box alert-error">
            <IconAlertCircle size={18} className="alert-icon" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="alert-box alert-success">
            <IconCheckCircle size={18} className="alert-icon" />
            <span>{message}</span>
          </div>
        )}

        <div className="input-group-modern">
          <label htmlFor="reg-name">Full Name</label>
          <div className="input-field-wrapper">
            <span className="input-icon-box">
              <IconUser size={18} />
            </span>
            <input
              id="reg-name"
              type="text"
              name="name"
              placeholder="e.g. Alex Morgan"
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>
        </div>

        <div className="input-group-modern">
          <label htmlFor="reg-email">Work Email</label>
          <div className="input-field-wrapper">
            <span className="input-icon-box">
              <IconMail size={18} />
            </span>
            <input
              id="reg-email"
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
          <label htmlFor="reg-password">Password</label>
          <div className="input-field-wrapper">
            <span className="input-icon-box">
              <IconLock size={18} />
            </span>
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Min. 8 characters"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
              autoComplete="new-password"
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

          {/* Real-time Password Strength Meter */}
          {formData.password && (
            <div className="strength-meter-container">
              <div className="strength-bar-track">
                <div
                  className="strength-bar-fill"
                  style={{
                    width: `${passwordStrength.score}%`,
                    backgroundColor: passwordStrength.color,
                  }}
                ></div>
              </div>
              <span className="strength-label" style={{ color: passwordStrength.color }}>
                Strength: <strong>{passwordStrength.label}</strong>
              </span>
            </div>
          )}
        </div>

        <div className="input-group-modern">
          <label htmlFor="reg-confirmPassword">Confirm Password</label>
          <div className="input-field-wrapper">
            <span className="input-icon-box">
              <IconLock size={18} />
            </span>
            <input
              id="reg-confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Re-enter your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              minLength={8}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
            >
              {showConfirmPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
            </button>
          </div>
        </div>

        <div className="form-options-row">
          <label className="checkbox-container">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
            />
            <span className="checkmark-custom"></span>
            <span className="checkbox-text">
              I agree to the <a href="#terms" onClick={(e) => { e.preventDefault(); alert("Nexus Terms of Service: Standard enterprise data usage and security terms apply."); }}>Terms of Service</a> &amp; Privacy Policy.
            </span>
          </label>
        </div>

        <button className="auth-primary-btn" type="submit" disabled={loading}>
          {loading ? (
            <span className="btn-loading-content">
              <span className="spinner-ring"></span>
              Creating Account...
            </span>
          ) : (
            <span>Create Free Account &rarr;</span>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Register;