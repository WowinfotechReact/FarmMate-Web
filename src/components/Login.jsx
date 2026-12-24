"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { VerifyUserOtpLoginApi } from "@/services/WebsiteAuth/websiteAuthService";
import { saveUserSession } from "@/helper/userSession";

const LoginContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/";

  const [mobileNumber, setMobileNumber] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpValues, setOtpValues] = useState(["", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Auto-focus next OTP box
  const handleOtpChange = (element, index) => {
    if (isNaN(element.value)) return;
    const newOtp = [...otpValues];
    newOtp[index] = element.value;
    setOtpValues(newOtp);
    setError("");
    if (element.value !== "" && element.nextSibling) {
      element.nextSibling.focus();
    }
  };

  // Backspace goes to previous box
  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otpValues[index] && index > 0) {
      const inputs = e.target.parentNode.querySelectorAll(".otp-box-input");
      inputs[index - 1]?.focus();
    }
  };

  // Step 1 — No API, just show OTP screen
  const handleSendOtp = (e) => {
    e.preventDefault();
    if (mobileNumber.length !== 10 || !/^[6-9]\d{9}$/.test(mobileNumber)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    setError("");
    setOtpValues(["", "", "", ""]);
    setOtpSent(true);
  };

  // Step 2 — Verify OTP via API → save session → redirect home
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const finalOtp = otpValues.join("");
    if (finalOtp.length < 4) {
      setError("Please enter the complete OTP.");
      return;
    }
    setLoading(true);
    setError("");
    const { data, error: apiErr } = await VerifyUserOtpLoginApi({ phoneNo: mobileNumber, otp: finalOtp });
    if (data && data.statusCode === 200) {
      // token is at data.responseData.data.token
      saveUserSession(data.responseData?.data ?? data.responseData);
      router.push(redirectTo);
    } else {
      setError(data?.errorMessage || data?.message || apiErr || "Invalid OTP. Please try again.");
    }
    setLoading(false);
  };

  // Resend — no API for now, just reset OTP boxes
  const handleResendOtp = () => {
    setOtpValues(["", "", "", ""]);
    setError("");
  };

  return (
    <section className="agri-auth-wrapper">
      <div className="auth-container">
        <div className="auth-split-layout">

          {/* Left Visual Banner */}
          <div className="auth-visual-side">
            <div className="visual-overlay"></div>
            <div className="visual-content">
              <h3>Next-Gen Bioscience & Crop Protection</h3>
              <p>Manage your supply of certified Bio-Products, Micronutrients,
                Fungicides, and premium Silica-based adjuvants.</p>
            </div>
          </div>

          {/* Right Form */}
          <div className="auth-form-side">
            <div className="form-box-wrapper">

              <div className="auth-header">
                <h2>Welcome to FarmMate</h2>
                <p>
                  {!otpSent
                    ? "Enter your phone number to secure your session."
                    : `We've sent a 4-digit secure code to +91 ${mobileNumber}.`}
                </p>
              </div>

              {/* SCREEN 1 — Phone Number */}
              {!otpSent ? (
                <form className="agri-auth-form" onSubmit={handleSendOtp} noValidate>
                  <div className="input-group-custom">
                    <label>Mobile Number *</label>
                    <div className="input-with-icon">
                      <span className="country-code-prefix">+91</span>
                      <input
                        type="tel"
                        maxLength={10}
                        placeholder="Enter 10-digit number"
                        value={mobileNumber}
                        onChange={e => { setMobileNumber(e.target.value.replace(/\D/g, "")); setError(""); }}
                        required
                        autoFocus
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="auth-error-msg">
                      <i className="ph ph-warning-circle" /> {error}
                    </div>
                  )}

                  <button type="submit" className="agri-auth-btn">
                    Send Verification Code <i className="ph ph-paper-plane-tilt" />
                  </button>
                </form>

              ) : (
                /* SCREEN 2 — OTP Verification */
                <form className="agri-auth-form" onSubmit={handleVerifyOtp} noValidate>
                  <div className="input-group-custom text-center-align">
                    <label className="otp-label">Enter Security Code</label>

                    <div className="otp-fields-row">
                      {otpValues.map((data, index) => (
                        <input
                          key={index}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          className="otp-box-input"
                          value={data}
                          onChange={e => handleOtpChange(e.target, index)}
                          onKeyDown={e => handleOtpKeyDown(e, index)}
                          onFocus={e => e.target.select()}
                          autoFocus={index === 0}
                        />
                      ))}
                    </div>

                    <div className="otp-meta-actions">
                      <span className="phone-targeted">Sent to +91 {mobileNumber}</span>
                      <button
                        type="button"
                        className="back-edit-btn"
                        onClick={() => { setOtpSent(false); setOtpValues(["", "", "", ""]); setError(""); }}
                      >
                        <i className="ph ph-pencil-simple" /> Edit Number
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="auth-error-msg">
                      <i className="ph ph-warning-circle" /> {error}
                    </div>
                  )}

                  <button type="submit" className="agri-auth-btn" disabled={loading}>
                    {loading ? (
                      <><span className="auth-spinner" /> Verifying…</>
                    ) : (
                      <>Verify & Proceed <i className="ph ph-shield-check" /></>
                    )}
                  </button>

                  <div className="resend-context text-center">
                    <p>
                      Didn't receive the code?{" "}
                      <button type="button" className="resend-link-btn" onClick={handleResendOtp}>
                        Resend OTP
                      </button>
                    </p>
                  </div>
                </form>
              )}

              <div className="auth-legal-footer">
                <p>By continuing, you agree to AgriSearch's{" "}
                  <Link href="/terms-conditions">Terms of Service</Link> &{" "}
                  <Link href="/privacy-policy">Privacy Policy</Link>.
                </p>
              </div>

            </div>
          </div>

        </div>
      </div>

      <style>{`
        .auth-error-msg {
          display: flex; align-items: center; gap: 7px;
          background: #fff4f4; border: 1px solid #fca5a5;
          border-radius: 8px; padding: 9px 13px;
          font-size: 0.82rem; color: #dc2626; margin-bottom: 14px;
        }
        .auth-spinner {
          width: 15px; height: 15px;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: #fff; border-radius: 50%;
          display: inline-block;
          animation: authSpin 0.7s linear infinite;
        }
        @keyframes authSpin { to { transform: rotate(360deg); } }
        .agri-auth-btn:disabled { opacity: 0.7; cursor: not-allowed; }
      `}</style>
    </section>
  );
};

export default function Login() {
  return (
    <Suspense fallback={<div style={{ minHeight: 400 }} />}>
      <LoginContent />
    </Suspense>
  );
}