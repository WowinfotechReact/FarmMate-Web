"use client";
import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { AddEnquiryApi } from "@/services/Enquiry/enquiryService";

const EMPTY = { firstName: "", lastName: "", mobileNo: "", email: "", enquiryMessage: "" };

// ── Form Section as a separate component ──
const FormSection = ({ 
  form, 
  errors, 
  loading, 
  submitted, 
  apiError, 
  isContactPage,
  handleChange,
  handleSubmit
}) => (
  <form onSubmit={handleSubmit} noValidate className={isContactPage ? "auc-form-card" : "premium-form-card"}>
    <div className="row">

      <div className={`col-md-6 ${isContactPage ? "" : "form-field-group"}`} style={isContactPage ? { marginBottom: 20 } : {}}>
        <label className={isContactPage ? "auc-input-label" : "form-field-label"}>
          First Name <span className="text-danger">*</span>
        </label>
        <input
          type="text" id="firstName"
          className={`${isContactPage ? "auc-form-control" : "custom-form-input"}${errors.firstName ? " contact-input-error" : ""}`}
          placeholder="e.g. Ramesh"
          value={form.firstName} onChange={handleChange}
        />
        {errors.firstName && <div className="contact-error-msg">{errors.firstName}</div>}
      </div>

      <div className={`col-md-6 ${isContactPage ? "" : "form-field-group"}`} style={isContactPage ? { marginBottom: 20 } : {}}>
        <label className={isContactPage ? "auc-input-label" : "form-field-label"}>
          Last Name <span className="text-danger">*</span>
        </label>
        <input
          type="text" id="lastName"
          className={`${isContactPage ? "auc-form-control" : "custom-form-input"}${errors.lastName ? " contact-input-error" : ""}`}
          placeholder="e.g. Kumar"
          value={form.lastName} onChange={handleChange}
        />
        {errors.lastName && <div className="contact-error-msg">{errors.lastName}</div>}
      </div>

      <div className={`col-md-6 ${isContactPage ? "" : "form-field-group"}`} style={isContactPage ? { marginBottom: 20 } : {}}>
        <label className={isContactPage ? "auc-input-label" : "form-field-label"}>
          Mobile Number <span className="text-danger">*</span>
        </label>
        <input
          type="tel" id="mobileNo"
          className={`${isContactPage ? "auc-form-control" : "custom-form-input"}${errors.mobileNo ? " contact-input-error" : ""}`}
          placeholder="+91 XXXXX XXXXX"
          value={form.mobileNo} onChange={handleChange} maxLength={10}
        />
        {errors.mobileNo && <div className="contact-error-msg">{errors.mobileNo}</div>}
      </div>

      <div className={`col-md-6 ${isContactPage ? "" : "form-field-group"}`} style={isContactPage ? { marginBottom: 20 } : {}}>
        <label className={isContactPage ? "auc-input-label" : "form-field-label"}>
          Email Address <span className="text-danger">*</span>
        </label>
        <input
          type="email" id="email"
          className={`${isContactPage ? "auc-form-control" : "custom-form-input"}${errors.email ? " contact-input-error" : ""}`}
          placeholder="you@example.com"
          value={form.email} onChange={handleChange}
        />
        {errors.email && <div className="contact-error-msg">{errors.email}</div>}
      </div>

      <div className={`col-12 ${isContactPage ? "" : "form-field-group"}`} style={isContactPage ? { marginBottom: 20 } : {}}>
        <label className={isContactPage ? "auc-input-label" : "form-field-label"}>
          Your Message <span className="text-danger">*</span>
        </label>
        <textarea
          id="enquiryMessage" rows="5"
          className={`${isContactPage ? "auc-form-control" : "custom-form-textarea"}${errors.enquiryMessage ? " contact-input-error" : ""}`}
          placeholder="Tell us about your crops, requirements, or any question you have..."
          value={form.enquiryMessage} onChange={handleChange}
        />
        {errors.enquiryMessage && <div className="contact-error-msg">{errors.enquiryMessage}</div>}
      </div>

      {apiError && (
        <div className="col-12" style={{ marginBottom: 12 }}>
          <div className="contact-api-error">
            <i className="ph ph-warning-circle" /> {apiError}
          </div>
        </div>
      )}

      {submitted && (
        <div className="col-12" style={{ marginBottom: 12 }}>
          <div className="contact-success-msg">
            <i className="ph ph-check-circle" /> We've received your enquiry and will get back to you shortly.
          </div>
        </div>
      )}

      <div className={`col-12 ${isContactPage ? "mt-4" : "mt-8"}`}>
        <button
          type="submit"
          className={isContactPage ? "auc-btn-submit" : "form-submit-btn"}
          disabled={loading}
        >
          {loading ? (
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <span className="contact-spinner" />
              Sending…
            </span>
          ) : "Submit Message"}
        </button>
      </div>

    </div>
  </form>
);

const ContactUs = () => {
  const pathname = usePathname();
  const isContactPage = pathname === "/contact";

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleChange = (e) => {
    const { id, value } = e.target;
    
    // Real-time input filtering
    let filteredValue = value;
    
    if (id === "firstName" || id === "lastName") {
      // Only allow letters, spaces, and hyphens for names
      filteredValue = value.replace(/[^a-zA-Z\s\-]/g, "");
    }
    
    if (id === "mobileNo") {
      // Only allow digits for mobile number
      filteredValue = value.replace(/\D/g, "");
    }

    // Never allow a field to start with a space
    filteredValue = filteredValue.replace(/^\s+/, "");

    setForm(f => ({ ...f, [id]: filteredValue }));
    if (errors[id]) setErrors(p => ({ ...p, [id]: "" }));
    setApiError("");
  };

  const validate = () => {
    const e = {};
    
    // First Name: Required, only letters, spaces, and hyphens
    if (!form.firstName.trim()) {
      e.firstName = "Please enter your first name.";
    } else if (!/^[a-zA-Z\s\-]+$/.test(form.firstName.trim())) {
      e.firstName = "First name should only contain letters, spaces, and hyphens.";
    } else if (form.firstName.trim().length < 2) {
      e.firstName = "First name must be at least 2 characters.";
    }
    
    // Last Name: Required, only letters, spaces, and hyphens
    if (!form.lastName.trim()) {
      e.lastName = "Please enter your last name.";
    } else if (!/^[a-zA-Z\s\-]+$/.test(form.lastName.trim())) {
      e.lastName = "Last name should only contain letters, spaces, and hyphens.";
    } else if (form.lastName.trim().length < 2) {
      e.lastName = "Last name must be at least 2 characters.";
    }
    
    // Mobile Number: Required, only digits, starts with 6-9, exactly 10 digits
    const mobileClean = form.mobileNo.replace(/\s+/g, "");
    if (!mobileClean) {
      e.mobileNo = "Please enter your mobile number.";
    } else if (!/^[6-9]\d{9}$/.test(mobileClean)) {
      e.mobileNo = "Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.";
    }
    
    // Email: Required, valid email format
    const emailClean = form.email.trim();
    if (!emailClean) {
      e.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      e.email = "Please enter a valid email address (e.g., name@domain.com).";
    }
    
    // Message: Required, minimum 10 characters
    if (!form.enquiryMessage.trim()) {
      e.enquiryMessage = "Please enter your message.";
    } else if (form.enquiryMessage.trim().length < 10) {
      e.enquiryMessage = "Message must be at least 10 characters.";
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

    const { data, error } = await AddEnquiryApi({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      mobileNo: form.mobileNo.trim(),
      email: form.email.trim(),
      enquiryMessage: form.enquiryMessage.trim(),
    });

    if (data && (data.statusCode === 200 || data.statusCode === 201)) {
      setSubmitted(true);
      setForm(EMPTY);
      setErrors({});
    } else {
      setApiError(data?.errorMessage || data?.message || error || "Something went wrong. Please try again.");
    }
    setLoading(false);
  };

  // ── HOME PAGE layout ── (form left, map right — no contact info cards)
  if (!isContactPage) {
    return (
      <section className="contact-us-section w-100">
        <div className="container">
          <div className="row g-5 align-items-stretch">

            <div className="col-lg-7">
              <div className="mb-32">
                <h2 className="contact-main-title mb-12">Get in Touch with Our Agri Experts</h2>
                <p className="contact-sub-desc">
                  Have a question about seeds, fertilizers, crop protection, or bulk orders?
                  Our expert team is happy to assist farmers and dealers alike.
                </p>
              </div>
              <FormSection 
                form={form}
                errors={errors}
                loading={loading}
                submitted={submitted}
                apiError={apiError}
                isContactPage={isContactPage}
                handleChange={handleChange}
                handleSubmit={handleSubmit}
              />
            </div>

            <div className="col-lg-5 d-flex flex-column">
              <h3 className="contact-section-title">Our Location</h3>
              <div className="embedded-map-container flex-grow-1">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3933.2428077941604!2d77.15628240970902!3d9.66028297874996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b07abe6ecd96e87%3A0x8c35a7461b406b7e!2sFARMMATE%20AGRI%20SOLUTIONS!5e0!3m2!1sen!2sin!4v1785818087015!5m2!1sen!2sin"
                  width="100%" height="100%"
                  style={{ border: 0 }}
                  allowFullScreen="" loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  title="Office Location Map"
                />
              </div>
            </div>

          </div>
        </div>
        <SharedStyles />
      </section>
    );
  }

  // ── CONTACT PAGE layout ── (form left, contact info cards + map right)
  return (
    <section className="auc-main-wrapper">
      <div className="container">

        <div className="text-center mb-5">
          <h2 className="auc-section-title mb-3">Get in Touch with Our Agri Experts</h2>
          <p className="auc-section-subtitle">
            Have a question about seeds, fertilizers, crop protection, or bulk orders? Our expert team is happy to assist farmers and dealers alike.
          </p>
        </div>

        <div className="row g-5 mt-2">

          {/* Left: Form */}
          <div className="col-lg-7">
            <FormSection 
              form={form}
              errors={errors}
              loading={loading}
              submitted={submitted}
              apiError={apiError}
              isContactPage={isContactPage}
              handleChange={handleChange}
              handleSubmit={handleSubmit}
            />
          </div>

          {/* Right: Contact info + Map */}
          <div className="col-lg-5">
            <div className="d-flex flex-column gap-4 h-100">

              <div className="auc-info-card">
                <h4 className="auc-info-title mb-4">Official Contact Desk</h4>
                <div className="d-flex flex-column gap-3">
                  <div className="auc-meta-box">
                    <div className="auc-icon-container"><i className="ph-fill ph-phone" /></div>
                    <div>
                      <span className="auc-meta-tag">Call Center</span>
                      <a href="tel:+919207168006" className="auc-meta-value">+91 92071 68006</a>
                    </div>
                  </div>
                  <div className="auc-meta-box">
                    <div className="auc-icon-container"><i className="ph-fill ph-envelope-simple" /></div>
                    <div>
                      <span className="auc-meta-tag">Email Us</span>
                      <a href="mailto:agrisearchkerala@gmail.com" className="auc-meta-value">agrisearchkerala@gmail.com</a>
                    </div>
                  </div>
                  <div className="auc-meta-box">
                    <div className="auc-icon-container"><i className="ph-fill ph-map-pin" /></div>
                    <div>
                      <span className="auc-meta-tag">Corporate Office</span>
                      {/* <span className="auc-meta-value">PO: B-4/30, 1st Floor, Sector-14, Nashik - 420005</span> */}
                    </div>
                  </div>
                </div>
              </div>

              <div className="auc-map-wrapper flex-grow-1 overflow-hidden">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3933.2428077941604!2d77.15628240970902!3d9.66028297874996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b07abe6ecd96e87%3A0x8c35a7461b406b7e!2sFARMMATE%20AGRI%20SOLUTIONS!5e0!3m2!1sen!2sin!4v1785818087015!5m2!1sen!2sin"
                  width="100%" height="100%"
                  style={{ border: 0, minHeight: "280px" }}
                  allowFullScreen="" loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  title="Agri Search Corporate Map"
                />
              </div>

            </div>
          </div>

        </div>
      </div>
      <SharedStyles />
    </section>
  );
};

// Shared validation + API styles injected once
const SharedStyles = () => (
  <style>{`
    .contact-input-error {
      border-color: #dc2626 !important;
      box-shadow: 0 0 0 3px rgba(220,38,38,0.08) !important;
    }
    .contact-error-msg {
      font-size: 0.76rem;
      color: #dc2626;
      margin-top: 4px;
    }
    .contact-api-error {
      background: #fff4f4;
      border: 1px solid #fca5a5;
      border-radius: 8px;
      padding: 10px 14px;
      font-size: 0.83rem;
      color: #dc2626;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .contact-success-msg {
      background: #f0fdf4;
      border: 1px solid #86efac;
      border-radius: 8px;
      padding: 10px 14px;
      font-size: 0.83rem;
      color: #15803d;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .contact-spinner {
      width: 15px; height: 15px;
      border: 2px solid rgba(255,255,255,0.35);
      border-top-color: #fff;
      border-radius: 50%;
      display: inline-block;
      animation: cSpin 0.7s linear infinite;
    }
    @keyframes cSpin { to { transform: rotate(360deg); } }
    button[disabled] { opacity: 0.7; cursor: not-allowed; }
  `}</style>
);

export default ContactUs;