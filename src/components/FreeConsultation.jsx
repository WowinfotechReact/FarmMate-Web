"use client";
import React, { useState, useEffect } from "react";
import { AddConsultationApi } from "@/services/Consultation/consultationService";
import axios from "axios";

// const BASE_URL = "https://api.agrisearch.wowinfosolutions.com/";
const BASE_URL = "https://api.agrisearchkerala.com/";


// Public no-auth GET helper
const publicGet = async (endpoint) => {
  try {
    const res = await axios.get(`${BASE_URL}${endpoint}`);
    return { data: res.data };
  } catch { return { data: null }; }
};

const EMPTY = {
  firstName: "",
  lastName: "",
  email: "",
  mobileNumber: "",
  cropID: "",
  consultationTopicID: "",
  description: "",
};

const FreeConsultation = () => {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [crops, setCrops] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState("");

  // Load crop and topic lookups on mount — public endpoints, no auth
  useEffect(() => {
    const loadLookups = async () => {
      const [cropRes, topicRes] = await Promise.all([
        publicGet("api/crop/crop-lookup"),
        publicGet("api/consultation-topic/consultation-topic-lookup"),
      ]);

      if (cropRes.data) {
        const list = Array.isArray(cropRes.data.responseData?.data) ? cropRes.data.responseData.data
          : Array.isArray(cropRes.data.responseData) ? cropRes.data.responseData
          : Array.isArray(cropRes.data.data) ? cropRes.data.data
          : Array.isArray(cropRes.data) ? cropRes.data : [];
        // Lookup APIs already return active records only — no filter needed
        setCrops(list);
      }

      if (topicRes.data) {
        const list = Array.isArray(topicRes.data.responseData?.data) ? topicRes.data.responseData.data
          : Array.isArray(topicRes.data.responseData) ? topicRes.data.responseData
          : Array.isArray(topicRes.data.data) ? topicRes.data.data
          : Array.isArray(topicRes.data) ? topicRes.data : [];
        // Lookup APIs already return active records only — no filter needed
        setTopics(list);
      }
    };
    loadLookups();
  }, []);

  const handleChange = (e) => {
    const { id, value } = e.target;
    let filteredValue = value;

    if (id === "firstName" || id === "lastName") {
      // Letters only, no leading space
      filteredValue = value.replace(/[^a-zA-Z\s]/g, "").replace(/^\s+/, "");
      // Auto-capitalize the first letter of each word
      filteredValue = filteredValue.replace(/(^|\s)([a-z])/g, (m, sep, ch) => sep + ch.toUpperCase());
    }

    if (id === "email") {
      // Only characters valid in an email address, no spaces
      filteredValue = value.replace(/[^a-zA-Z0-9@._%+-]/g, "");
    }

    // Never allow a field to start with a space
    filteredValue = filteredValue.replace(/^\s+/, "");

    setForm(f => ({ ...f, [id]: filteredValue }));
    // Clear field error on change
    if (errors[id]) setErrors(p => ({ ...p, [id]: "" }));
    setApiError("");
  };

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) {
      e.firstName = "Please enter your first name.";
    } else if (!/^[a-zA-Z][a-zA-Z\s]*$/.test(form.firstName.trim())) {
      e.firstName = "First name should only contain letters.";
    }
    if (!form.lastName.trim()) {
      e.lastName = "Please enter your last name.";
    } else if (!/^[a-zA-Z][a-zA-Z\s]*$/.test(form.lastName.trim())) {
      e.lastName = "Last name should only contain letters.";
    }
    if (!form.email.trim()) {
      e.email = "Please enter your email address.";
    } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/.test(form.email.trim())) {
      e.email = "Please enter a valid email address (e.g. name@example.com).";
    }
    if (!form.mobileNumber.trim()) {
      e.mobileNumber = "Please enter your mobile number.";
    } else if (!/^[6-9]\d{9}$/.test(form.mobileNumber.replace(/\s+/g, ""))) {
      e.mobileNumber = "Please enter a valid 10-digit Indian mobile number.";
    }
    if (!form.cropID) e.cropID = "Please select your primary crop type.";
    if (!form.consultationTopicID) e.consultationTopicID = "Please select a consultation topic.";
    if (!form.description.trim()) {
      e.description = "Please describe your requirements or issues.";
    } else if (form.description.trim().length < 10) {
      e.description = "Description is too short — please provide at least 10 characters.";
    }
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstKey = Object.keys(validationErrors)[0];
      document.getElementById(firstKey)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setLoading(true);
    setApiError("");

    const { data, error } = await AddConsultationApi({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      mobileNumber: form.mobileNumber.trim(),
      // Send numeric IDs — API column expects integer, not UUID
      cropID: Number(form.cropID),
      consultationTopicID: Number(form.consultationTopicID),
      description: form.description.trim(),
    });

    if (data && (data.statusCode === 200 || data.statusCode === 201)) {
      setSubmitted(true);
      setForm(EMPTY);
      setErrors({});
    } else {
      setApiError(
        data?.errorMessage ||
        data?.message ||
        error ||
        "Something went wrong. Please try again."
      );
    }
    setLoading(false);
  };

  // ── Success screen ──
  if (submitted) {
    return (
      <section className="fcp-main-wrapper">
        <div className="container">
          <div className="fcp-consultation-card text-center" style={{ padding: "56px 32px" }}>
            <div style={{ width: 72, height: 72, background: "#e8f5ee", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: "2rem", color: "#1a5c38" }}>
              <i className="ph ph-check-circle" />
            </div>
            <h3 style={{ fontSize: "1.4rem", fontWeight: 700, color: "#1a2e20", marginBottom: 10 }}>
              Consultation Request Submitted!
            </h3>
            <p style={{ color: "#6b7c6b", fontSize: "0.9rem", maxWidth: 400, margin: "0 auto 24px" }}>
              Thank you! Our agri experts will get back to you within 24 hours.
            </p>
            <button
              className="fcp-btn-submit"
              style={{ width: "auto", padding: "12px 32px" }}
              onClick={() => setSubmitted(false)}
            >
              Submit Another Request
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="fcp-main-wrapper">
      <div className="container">

        {/* Top Header */}
        <div className="text-center mb-5">
          <h2 className="fcp-heading-title mb-20">Get a Free Agri Consultation</h2>
        </div>

        {/* Form Card */}
        <div className="fcp-consultation-card">
          <form onSubmit={handleSubmit} noValidate>
            <div className="row g-4">

              {/* First Name */}
              <div className="col-md-6">
                <label htmlFor="firstName" className="fcp-input-label">
                  First Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  id="firstName"
                  className={`fcp-form-control${errors.firstName ? " fcp-input-error" : ""}`}
                  placeholder="e.g. Ramesh"
                  value={form.firstName}
                  onChange={handleChange}
                />
                {errors.firstName && <div className="fcp-error-msg">{errors.firstName}</div>}
              </div>

              {/* Last Name */}
              <div className="col-md-6">
                <label htmlFor="lastName" className="fcp-input-label">
                  Last Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  id="lastName"
                  className={`fcp-form-control${errors.lastName ? " fcp-input-error" : ""}`}
                  placeholder="e.g. Kumar"
                  value={form.lastName}
                  onChange={handleChange}
                />
                {errors.lastName && <div className="fcp-error-msg">{errors.lastName}</div>}
              </div>

              {/* Email */}
              <div className="col-md-6">
                <label htmlFor="email" className="fcp-input-label">
                  Email Address <span className="text-danger">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  className={`fcp-form-control${errors.email ? " fcp-input-error" : ""}`}
                  placeholder="example@domain.com"
                  value={form.email}
                  onChange={handleChange}
                />
                {errors.email && <div className="fcp-error-msg">{errors.email}</div>}
              </div>

              {/* Mobile */}
              <div className="col-md-6">
                <label htmlFor="mobileNumber" className="fcp-input-label">
                  Mobile Number <span className="text-danger">*</span>
                </label>
                <input
                  type="tel"
                  id="mobileNumber"
                  className={`fcp-form-control${errors.mobileNumber ? " fcp-input-error" : ""}`}
                  placeholder="10-digit mobile number"
                  value={form.mobileNumber}
                  onChange={handleChange}
                  maxLength={10}
                />
                {errors.mobileNumber && <div className="fcp-error-msg">{errors.mobileNumber}</div>}
              </div>

              {/* Crop Lookup Dropdown */}
              <div className="col-md-6">
                <label htmlFor="cropID" className="fcp-input-label">
                  Primary Crop Type <span className="text-danger">*</span>
                </label>
                <div className="fcp-select-wrapper">
                  <select
                    id="cropID"
                    className={`fcp-form-control${errors.cropID ? " fcp-input-error" : ""}`}
                    value={form.cropID}
                    onChange={handleChange}
                  >
                    <option value="">
                      {crops.length === 0 ? "Loading crops…" : "Select your crop type"}
                    </option>
                    {crops.map((c, idx) => {
                      // Confirmed fields from API: cropID (integer), crop (string)
                      const numID = c.cropID ?? c.CropID ?? idx + 1;
                      const label = c.crop ?? c.Crop ?? c.CropName ?? `Crop ${idx + 1}`;
                      return <option key={`crop-${numID}-${idx}`} value={numID}>{label}</option>;
                    })}
                  </select>
                </div>
                {errors.cropID && <div className="fcp-error-msg">{errors.cropID}</div>}
              </div>

              {/* Consultation Topic Lookup Dropdown */}
              <div className="col-md-6">
                <label htmlFor="consultationTopicID" className="fcp-input-label">
                  Consultation Topic <span className="text-danger">*</span>
                </label>
                <div className="fcp-select-wrapper">
                  <select
                    id="consultationTopicID"
                    className={`fcp-form-control${errors.consultationTopicID ? " fcp-input-error" : ""}`}
                    value={form.consultationTopicID}
                    onChange={handleChange}
                  >
                    <option value="">
                      {topics.length === 0 ? "Loading topics…" : "What do you want to discuss?"}
                    </option>
                    {topics.map((t, idx) => {
                      // Confirmed fields: consultationTopicId (lowercase d), consultationTopic
                      const numID = t.consultationTopicId ?? t.consultationTopicID ?? t.ConsultationTopicID ?? idx + 1;
                      const label = t.consultationTopic ?? t.ConsultationTopic ?? t.label ?? `Topic ${idx + 1}`;
                      return <option key={`topic-${numID}-${idx}`} value={numID}>{label}</option>;
                    })}
                  </select>
                </div>
                {errors.consultationTopicID && <div className="fcp-error-msg">{errors.consultationTopicID}</div>}
              </div>

              {/* Description */}
              <div className="col-12">
                <label htmlFor="description" className="fcp-input-label">
                  Describe Your Requirements / Issues <span className="text-danger">*</span>
                </label>
                <textarea
                  id="description"
                  className={`fcp-form-control${errors.description ? " fcp-input-error" : ""}`}
                  rows="4"
                  placeholder="Tell us about your current crop stage, any diseases, or specific questions you want solved..."
                  value={form.description}
                  onChange={handleChange}
                />
                {errors.description && <div className="fcp-error-msg">{errors.description}</div>}
              </div>

              {/* API Error */}
              {apiError && (
                <div className="col-12">
                  <div className="fcp-api-error">
                    <i className="ph ph-warning-circle" /> {apiError}
                  </div>
                </div>
              )}

              {/* Submit */}
              <div className="col-12 text-center mt-4">
                <button type="submit" className="fcp-btn-submit" disabled={loading}>
                  {loading ? (
                    <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                      <span style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block", animation: "fcpSpin 0.7s linear infinite" }} />
                      Submitting…
                    </span>
                  ) : "Request Free Consultation"}
                </button>
              </div>

            </div>
          </form>
        </div>

      </div>

      <style>{`
        .fcp-input-error {
          border-color: #dc2626 !important;
          box-shadow: 0 0 0 3px rgba(220,38,38,0.1) !important;
        }
        .fcp-error-msg {
          font-size: 0.78rem;
          color: #dc2626;
          margin-top: 5px;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .fcp-api-error {
          background: #fff4f4;
          border: 1px solid #fca5a5;
          border-radius: 8px;
          padding: 12px 16px;
          font-size: 0.85rem;
          color: #dc2626;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .fcp-btn-submit:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        @keyframes fcpSpin { to { transform: rotate(360deg); } }
      `}</style>
    </section>
  );
};

export default FreeConsultation;