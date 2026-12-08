import React from "react";
import { Link } from "react-router-dom";
import { IconShield, IconSparkles } from "./Icons";

function AuthLayout({ title, subtitle, children, footerText, footerLink, footerLinkText }) {
  return (
    <div className="auth-wrapper">
      {/* Ambient background glows */}
      <div className="ambient-glow glow-1"></div>
      <div className="ambient-glow glow-2"></div>
      <div className="ambient-glow glow-3"></div>

      <div className="auth-container-grid">
        {/* Left Side: Modern Brand Showcase (Desktop) */}
        <div className="auth-showcase">
          <div className="showcase-header">
            <div className="brand-badge">
              <div className="brand-badge-icon">
                <IconSparkles size={20} />
              </div>
              <span className="brand-name">Nexus<span className="brand-dot">.</span>io</span>
            </div>
            <div className="system-status-pill">
              <span className="status-dot"></span>
              <span>API Gateway v2.4 Active</span>
            </div>
          </div>

          <div className="showcase-content">
            <span className="showcase-tag">Next-Generation Platform</span>
            <h2 className="showcase-title">
              Secure Identity & Enterprise Dashboard System
            </h2>
            <p className="showcase-desc">
              Experience seamless authentication coupled with real-time analytics, modular workflows, and responsive security infrastructure.
            </p>

            <div className="showcase-features">
              <div className="feature-item">
                <div className="feature-icon">
                  <IconShield size={18} />
                </div>
                <div>
                  <strong>End-to-End Encryption</strong>
                  <p>Encrypted session tokens & secure storage</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">
                  <IconSparkles size={18} />
                </div>
                <div>
                  <strong>Intelligent Metrics Engine</strong>
                  <p>Real-time analytics & interactive charts</p>
                </div>
              </div>
            </div>
          </div>

          <div className="showcase-footer">
            <div className="avatar-group">
              <span className="mini-avatar av-1">JD</span>
              <span className="mini-avatar av-2">SC</span>
              <span className="mini-avatar av-3">AK</span>
              <span className="mini-avatar av-more">+2.4k</span>
            </div>
            <p className="trusted-text">Trusted by 2,400+ teams worldwide</p>
          </div>
        </div>

        {/* Right Side: Form Card */}
        <div className="auth-form-column">
          <div className="auth-glass-card">
            <div className="mobile-brand-bar">
              <div className="brand-badge-icon small">
                <IconSparkles size={16} />
              </div>
              <span className="brand-name">Nexus<span className="brand-dot">.</span>io</span>
            </div>

            <div className="auth-heading-area">
              <h1 className="auth-title">{title}</h1>
              <p className="auth-subtitle">{subtitle}</p>
            </div>

            <div className="auth-body">
              {children}
            </div>

            {footerText && footerLink && (
              <div className="auth-footer-area">
                <span>{footerText}</span>{" "}
                <Link to={footerLink} className="auth-redirect-link">
                  {footerLinkText}
                </Link>
              </div>
            )}
          </div>

          <div className="auth-bottom-notes">
            <span>&copy; {new Date().getFullYear()} Nexus Platform Inc. All rights reserved.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;