"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LoginApi } from "@/services/Auth/authService";

export default function AdminLoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value.replace(/\s/g, "") });
    setError("");
  };

  const blockSpace = (e) => {
    if (e.key === " ") e.preventDefault();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, status, error: apiError } = await LoginApi({
      email: form.email,
      password: form.password,
    });

    if (status === 200 && data) {
      // Token is at: data.responseData.data.token
      const token = data.responseData?.data?.token ?? null;
      const user = data.responseData?.data ?? null;

      if (token) {
  localStorage.setItem("admin_auth", JSON.stringify(user));
      JSON.stringify



        sessionStorage.setItem("admin_auth", "true");
        sessionStorage.setItem("admin_token", token);
        if (user) sessionStorage.setItem("admin_user", JSON.stringify(user));
        router.push("/admin");
      } else {
        setError("Login failed: token not received. Please try again.");
        setLoading(false);
      }
    } else {
      setError(
        apiError ||
        data?.message ||
        data?.errorMessage ||
        "Invalid email or password. Please try again."
      );
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        .admin-login-bg {
          min-height: 100vh;
          background: linear-gradient(135deg, #0d3320 0%, #1a5c38 60%, #2e8b57 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Inter', 'Segoe UI', sans-serif;
        }
        .login-card {
          background: #fff;
          border-radius: 16px;
          box-shadow: 0 24px 64px rgba(0,0,0,0.25);
          padding: 48px 40px 40px;
          width: 100%;
          max-width: 420px;
        }
        .login-logo {
          text-align: center;
          margin-bottom: 28px;
        }
        .login-logo .brand-badge {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: #f0f9f4;
          border: 2px solid #1a5c38;
          border-radius: 12px;
          padding: 10px 20px;
        }
        .login-logo .brand-name {
          font-size: 1.2rem;
          font-weight: 700;
          color: #1a5c38;
          letter-spacing: 0.5px;
        }
        .login-logo .brand-sub {
          font-size: 0.7rem;
          color: #555;
          display: block;
          letter-spacing: 0.3px;
        }
        .admin-label {
          text-align: center;
          margin-bottom: 28px;
        }
        .admin-label h4 {
          font-size: 1.4rem;
          font-weight: 700;
          color: #1a2e20;
          margin: 0 0 4px;
        }
        .admin-label p {
          font-size: 0.85rem;
          color: #777;
          margin: 0;
        }
        .form-label {
          font-size: 0.82rem;
          font-weight: 600;
          color: #333;
          margin-bottom: 6px;
          display: block;
        }
        .form-control {
          border: 1.5px solid #dde5d9;
          border-radius: 8px;
          padding: 11px 14px;
          font-size: 0.9rem;
          transition: border-color 0.2s, box-shadow 0.2s;
          outline: none;
          width: 100%;
          font-family: inherit;
        }
        .form-control:focus {
          border-color: #1a5c38;
          box-shadow: 0 0 0 3px rgba(26,92,56,0.12);
        }
        .btn-admin-login {
          background: #1a5c38;
          color: #fff;
          border: none;
          border-radius: 8px;
          padding: 12px;
          font-size: 0.95rem;
          font-weight: 600;
          width: 100%;
          cursor: pointer;
          transition: background 0.2s, transform 0.1s;
          margin-top: 4px;
          font-family: inherit;
        }
        .btn-admin-login:hover { background: #14472b; }
        .btn-admin-login:active { transform: scale(0.98); }
        .btn-admin-login:disabled { opacity: 0.7; cursor: not-allowed; }
        .error-box {
          background: #fff4f4;
          border: 1px solid #f5c2c2;
          border-radius: 8px;
          padding: 10px 14px;
          font-size: 0.83rem;
          color: #c0392b;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .back-link {
          text-align: center;
          margin-top: 20px;
          font-size: 0.82rem;
          color: #888;
        }
        .back-link a { color: #1a5c38; text-decoration: none; font-weight: 600; }
        .back-link a:hover { text-decoration: underline; }
        .input-icon-wrap { position: relative; }
        .input-icon-wrap .form-control { padding-left: 40px; }
        .input-icon-wrap .field-icon {
          position: absolute;
          left: 13px;
          top: 50%;
          transform: translateY(-50%);
          color: #1a5c38;
          font-size: 0.9rem;
        }
        .pw-toggle {
          position: absolute;
          right: 13px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: #aaa;
          font-size: 0.9rem;
          padding: 0;
          display: flex;
          align-items: center;
        }
        .pw-toggle:hover { color: #1a5c38; }
        .input-icon-wrap .form-control.has-toggle { padding-right: 38px; }
        .spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          display: inline-block;
          margin-right: 8px;
          vertical-align: middle;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="admin-login-bg">
        <div className="login-card">
          {/* Logo */}
          <div className="login-logo">
            <div className="brand-badge">
              <img src="/assets/images/logo/favicon.png" alt="Agri Search" width="28" height="28" />
              <div>
                <span className="brand-name">AGRI SEARCH</span>
                <span className="brand-sub">(INDIA) PVT. LTD.</span>
              </div>
            </div>
          </div>

          <div className="admin-label">
            <h4>Admin Panel Login</h4>
            <p>Sign in to manage your store</p>
          </div>

          {error && (
            <div className="error-box">
              <i className="ph ph-warning-circle" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3" style={{ marginBottom: 16 }}>
              <label className="form-label">Email Address</label>
              <div className="input-icon-wrap">
                <span className="field-icon">
                  <i className="ph ph-envelope" />
                </span>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="admin@agrisearch.in"
                  value={form.email}
                  onChange={handleChange}
                  onKeyDown={blockSpace}
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <label className="form-label">Password</label>
              <div className="input-icon-wrap">
                <span className="field-icon">
                  <i className="ph ph-lock" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  className="form-control has-toggle"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  onKeyDown={blockSpace}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="pw-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  <i className={`ph ${showPassword ? "ph-eye-slash" : "ph-eye"}`} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-admin-login"
              disabled={loading}
            >
              {loading ? (
                <><span className="spinner" />Signing in…</>
              ) : (
                "Sign In to Admin Panel"
              )}
            </button>
          </form>

          <div className="back-link">
            <Link href="/">← Back to Website</Link>
          </div>
        </div>
      </div>
    </>
  );
}