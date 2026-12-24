"use client";
import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import {
  TestimonialListApi,
  AddTestimonialApi,
  GetTestimonialModelApi,
  ChangeTestimonialStatusApi,
} from "@/services/Testimonial/testimonialService";

const EMPTY = { testimonial: "", rating: 5, customerName: "", designation: "" };
const PAGE_SIZE = 5;

export default function TestimonialsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editKeyID, setEditKeyID] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [toast, setToast] = useState(null);
  const [errors, setErrors] = useState({});
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [savingLoading, setSavingLoading] = useState(false);
  const [statusLoadingId, setStatusLoadingId] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Function to remove numbers from string
  const removeNumbers = (value) => {
    return value.replace(/[0-9]/g, '');
  };

  // Sanitize: strip numbers, strip leading spaces, capitalize first letter
  const sanitizeText = (value) => {
    let v = value.replace(/[0-9]/g, '');       // no numbers
    v = v.replace(/^\s+/, '');                  // no leading space
    if (v.length > 0) {
      v = v.charAt(0).toUpperCase() + v.slice(1); // capital first letter
    }
    return v;
  };

  const fetchList = useCallback(async (keyword = "") => {
    setLoading(true);
    const { data, error } = await TestimonialListApi({ pageNo: 0, pageSize: 1000, searchKeyword: keyword });
    if (data) {
      const list = Array.isArray(data.responseData?.data) ? data.responseData.data
        : Array.isArray(data.data) ? data.data
        : Array.isArray(data) ? data : [];
      setRows(list);
      setTotalCount(data.totalCount ?? list.length ?? 0);
    } else {
      showToast(error || "Failed to load testimonials.", "error");
      setRows([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchList(""); }, [fetchList]);

  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchList(search); }, 400);
    return () => clearTimeout(t);
  }, [search, fetchList]);

  const openAdd = () => { setForm(EMPTY); setErrors({}); setEditKeyID(null); setModal("form"); };

  const openEdit = async (row) => {
    const keyID = row.TestimonialKeyID;
    const { data, error } = await GetTestimonialModelApi(keyID);
    if (data) {
      const d = data.responseData ?? data;
      setForm({
        testimonial: d.Testimonial ?? d.testimonial ?? row.Testimonial ?? "",
        rating: Math.round(Number(d.Rating ?? d.rating ?? row.Rating ?? 5)),
        customerName: d.CustomerName ?? d.customerName ?? row.CustomerName ?? "",
        designation: d.Designation ?? d.designation ?? row.Designation ?? "",
      });
      setEditKeyID(keyID);
      setErrors({});
      setModal("form");
    } else {
      showToast(error || "Failed to load testimonial details.", "error");
    }
  };

  const closeModal = () => { setModal(null); setEditKeyID(null); };

  const validate = () => {
    const e = {};
    if (!form.customerName.trim()) {
      e.customerName = "Customer name is required.";
    } else if (/\d/.test(form.customerName)) {
      e.customerName = "Customer name should not contain numbers.";
    } else if (/^\s/.test(form.customerName)) {
      e.customerName = "Customer name should not start with a space.";
    } else if (form.customerName.length > 100) {
      e.customerName = "Customer name must not exceed 100 characters.";
    }

    if (!form.designation.trim()) {
      e.designation = "Designation is required.";
    } else if (/\d/.test(form.designation)) {
      e.designation = "Designation should not contain numbers.";
    } else if (/^\s/.test(form.designation)) {
      e.designation = "Designation should not start with a space.";
    } else if (form.designation.length > 30) {
      e.designation = "Designation must not exceed 30 characters.";
    }

    if (!form.testimonial.trim()) {
      e.testimonial = "Testimonial text is required.";
    } else if (/\d/.test(form.testimonial)) {
      e.testimonial = "Testimonial should not contain numbers.";
    } else if (/^\s/.test(form.testimonial)) {
      e.testimonial = "Testimonial should not start with a space.";
    } else if (form.testimonial.length > 130) {
      e.testimonial = "Testimonial must not exceed 130 characters.";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // Whether all required fields are validly filled (used to disable Save button)
  const isFormValid = () => {
    const nameOk = form.customerName.trim() !== "" &&
      !/\d/.test(form.customerName) &&
      !/^\s/.test(form.customerName) &&
      form.customerName.length <= 100;

    const desigOk = form.designation.trim() !== "" &&
      !/\d/.test(form.designation) &&
      !/^\s/.test(form.designation) &&
      form.designation.length <= 30;

    const testimonialOk = form.testimonial.trim() !== "" &&
      !/\d/.test(form.testimonial) &&
      !/^\s/.test(form.testimonial) &&
      form.testimonial.length <= 200;

    return nameOk && desigOk && testimonialOk;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSavingLoading(true);
    const { data, error } = await AddTestimonialApi({
      testimonialKeyID: editKeyID ?? null,
      testimonial: form.testimonial.trim(),
      rating: Number(form.rating),
      customerName: form.customerName.trim(),
      designation: form.designation.trim(),
    });
    if (data) {
      const successMessage = editKeyID ? "Testimonial updated successfully." : "Testimonial added successfully.";
      showToast(successMessage, "success");
      closeModal();
      if (!editKeyID) setPage(1);
      fetchList(search);
    } else {
      showToast(error || "Failed to save testimonial.", "error");
    }
    setSavingLoading(false);
  };

  const toggleStatus = async (row) => {
    const keyID = row.TestimonialKeyID;
    setStatusLoadingId(keyID);
    const { data, error } = await ChangeTestimonialStatusApi(keyID);
    if (data) {
      setRows(prev => prev.map(r => r.TestimonialKeyID === keyID ? { ...r, Status: r.Status === 1 ? 0 : 1 } : r));
      showToast("Status updated successfully.", "success");
    } else {
      showToast(error || "Failed to change status.", "error");
    }
    setStatusLoadingId(null);
  };

  const isRowActive = (row) => row.Status === 1;
  const getActiveCount = () => rows.filter(r => r.Status === 1).length;
  const getInactiveCount = () => rows.filter(r => r.Status === 0).length;

  const filtered = Array.isArray(rows)
    ? (filterStatus === "All" ? rows : rows.filter(r => filterStatus === "Active" ? r.Status === 1 : r.Status === 0))
    : [];

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const renderStars = (rating) =>
    Array.from({ length: 5 }, (_, i) => (
      <span key={i} style={{ color: i < rating ? "#f59e0b" : "#ddd", fontSize: "0.85rem" }}>★</span>
    ));

  return (
    <>
      <Helmet>
        <title>Testimonials | Agri Search Admin</title>
      </Helmet>
      <style>{`
        .tm-page { font-family:'Inter','Segoe UI',sans-serif; }
        .progress-wrap { display:none !important; }

        .tm-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-bottom:20px; }
        .tm-stat { background:#fff; border:1px solid #e4ede8; border-radius:10px; padding:16px 18px; display:flex; align-items:center; gap:12px; }
        .tm-stat-icon { width:38px; height:38px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:1.1rem; flex-shrink:0; }
        .tm-stat-val { font-size:1.4rem; font-weight:700; color:#1a2e20; line-height:1; }
        .tm-stat-lbl { font-size:0.73rem; color:#6b7c6b; margin-top:2px; }

        .tm-filters { display:flex; gap:10px; margin-bottom:18px; flex-wrap:wrap; }
        .filter-search { display:flex; align-items:center; gap:8px; background:#fff; border:1.5px solid #dde5d9; border-radius:8px; padding:8px 12px; flex:1; min-width:180px; }
        .filter-search input { border:none; outline:none; font-size:0.85rem; color:#333; background:none; width:100%; }
        .filter-search input::placeholder { color:#aaa; }
        .filter-search i { color:#888; font-size:0.9rem; flex-shrink:0; }
        .filter-select { border:1.5px solid #dde5d9; border-radius:8px; padding:8px 14px; font-size:0.85rem; color:#333; background:#fff; outline:none; cursor:pointer; }
        .btn-add { display:flex; align-items:center; gap:7px; background:#1a5c38; color:#fff; border:none; border-radius:8px; padding:10px 18px; font-size:0.85rem; font-weight:600; cursor:pointer; transition:background 0.15s; white-space:nowrap; }
        .btn-add:hover { background:#14472b; }

        .tm-table-wrap { background:#fff; border-radius:12px; border:1px solid #e4ede8; overflow:hidden; }
        .tm-table { width:100%; border-collapse:collapse; font-size:0.83rem; }
        .tm-table th { text-align:left; padding:11px 16px; font-size:0.71rem; font-weight:700; color:#6b7c6b; text-transform:uppercase; letter-spacing:0.5px; background:#f9fbf9; border-bottom:1px solid #e4ede8; }
        .tm-table td { padding:13px 16px; color:#333; border-bottom:1px solid #f0f4f0; vertical-align:middle; }
        .tm-table tr:last-child td { border-bottom:none; }
        .tm-table tr:hover td { background:#fafcfa; }
        .tm-table th:nth-child(1), .tm-table td:nth-child(1) { width:52px; }

        .sr-no { width:28px; height:28px; background:#f0f9f4; border-radius:7px; display:flex; align-items:center; justify-content:center; font-size:0.75rem; font-weight:700; color:#1a5c38; }

        .customer-cell .c-name { font-weight:600; color:#1a2e20; }
        .customer-cell .c-desig { font-size:0.75rem; color:#888; margin-top:2px; }

        .testimonial-text { font-size:0.82rem; color:#555; max-width:300px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-style:italic; }

        .toggle-wrap { display:flex; align-items:center; gap:8px; }
        .toggle { position:relative; width:38px; height:20px; display:inline-block; cursor:pointer; }
        .toggle input { opacity:0; width:0; height:0; }
        .toggle-slider { position:absolute; inset:0; background:#ddd; border-radius:20px; transition:background 0.2s; }
        .toggle-slider::before { content:""; position:absolute; width:14px; height:14px; left:3px; top:3px; background:#fff; border-radius:50%; transition:transform 0.2s; }
        .toggle input:checked + .toggle-slider { background:#1a5c38; }
        .toggle input:checked + .toggle-slider::before { transform:translateX(18px); }
        .toggle-lbl { font-size:0.75rem; font-weight:600; }
        .toggle-lbl.active { color:#1a5c38; }
        .toggle-lbl.inactive { color:#aaa; }
        .toggle-wrap.loading { opacity:0.5; pointer-events:none; }

        .action-btns { display:flex; gap:6px; }
        .act-btn { width:30px; height:30px; border-radius:7px; border:1.5px solid #e4ede8; background:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:0.9rem; transition:all 0.15s; }
        .act-btn.edit { color:#1a5c38; }
        .act-btn:hover { border-color:currentColor; background:#f9f9f9; }

        .skeleton-row td { padding:13px 16px; }
        .skeleton { background:linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%); background-size:200% 100%; animation:shimmer 1.2s infinite; border-radius:6px; height:16px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

        .tm-empty { text-align:center; padding:56px 20px; color:#aaa; }
        .tm-empty i { font-size:2.5rem; display:block; margin-bottom:10px; }
        .tm-empty p { font-size:0.85rem; }

        .pagination-row { display:flex; align-items:center; justify-content:space-between; padding:14px 16px; border-top:1px solid #f0f4f0; background:#fff; flex-wrap:wrap; gap:10px; }
        .pagination-info { font-size:0.78rem; color:#6b7c6b; }
        .pagination-info b { color:#1a2e20; }
        .pagination-btns { display:flex; align-items:center; gap:4px; }
        .pg-btn { min-width:32px; height:32px; border-radius:7px; border:1.5px solid #e4ede8; background:#fff; font-size:0.82rem; font-weight:600; color:#555; cursor:pointer; display:flex; align-items:center; justify-content:center; padding:0 8px; transition:all 0.15s; }
        .pg-btn:hover:not(:disabled) { border-color:#1a5c38; color:#1a5c38; background:#f0f9f4; }
        .pg-btn.active { background:#1a5c38; border-color:#1a5c38; color:#fff; }
        .pg-btn:disabled { opacity:0.35; cursor:not-allowed; }
        .pg-dots { font-size:0.82rem; color:#aaa; padding:0 4px; display:flex; align-items:center; }

        .modal-backdrop { position:fixed; inset:0; background:rgba(0,0,0,0.45); z-index:1000; display:flex; align-items:center; justify-content:center; padding:20px; }
        .modal-box { background:#fff; border-radius:14px; width:100%; max-width:480px; max-height:90vh; overflow-y:auto; box-shadow:0 24px 64px rgba(0,0,0,0.2); animation:modalIn 0.18s ease; }
        @keyframes modalIn { from{opacity:0;transform:translateY(14px) scale(0.98)} to{opacity:1;transform:translateY(0) scale(1)} }
        .modal-header { padding:18px 22px 14px; border-bottom:1px solid #e4ede8; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; background:#fff; z-index:1; }
        .modal-header h3 { font-size:1rem; font-weight:700; color:#1a2e20; margin:0; }
        .modal-close { width:30px; height:30px; border:none; background:#f3f7f3; border-radius:7px; cursor:pointer; font-size:1rem; display:flex; align-items:center; justify-content:center; color:#555; }
        .modal-close:hover { background:#e4ede8; }
        .modal-body { padding:20px 22px; }
        .modal-footer { padding:14px 22px; border-top:1px solid #e4ede8; display:flex; justify-content:flex-end; gap:10px; position:sticky; bottom:0; background:#fff; }

        .form-row { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
        .form-group { margin-bottom:15px; }
        .form-group label { display:block; font-size:0.78rem; font-weight:600; color:#333; margin-bottom:5px; }
        .form-group label span { color:#e53e3e; }
        .form-control { width:100%; border:1.5px solid #dde5d9; border-radius:8px; padding:9px 12px; font-size:0.85rem; color:#333; outline:none; transition:border-color 0.2s,box-shadow 0.2s; font-family:inherit; }
        .form-control:focus { border-color:#1a5c38; box-shadow:0 0 0 3px rgba(26,92,56,0.1); }
        .form-control.error { border-color:#dc2626; }
        .error-msg { font-size:0.73rem; color:#dc2626; margin-top:4px; }

        /* Star rating selector */
        .star-selector { display:flex; gap:6px; margin-top:4px; }
        .star-selector button { background:none; border:none; cursor:pointer; font-size:1.4rem; padding:0; line-height:1; transition:transform 0.1s; }
        .star-selector button:hover { transform:scale(1.2); }

        .btn-cancel { padding:9px 18px; border:1.5px solid #dde5d9; border-radius:8px; background:#fff; font-size:0.85rem; font-weight:600; color:#555; cursor:pointer; }
        .btn-cancel:hover { background:#f3f7f3; }
        .btn-save { padding:9px 20px; border:none; border-radius:8px; background:#1a5c38; color:#fff; font-size:0.85rem; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:7px; }
        .btn-save:hover { background:#14472b; }
        .btn-save:disabled { opacity:0.7; cursor:not-allowed; }
        .spin { width:14px; height:14px; border:2px solid rgba(255,255,255,0.4); border-top-color:#fff; border-radius:50%; animation:spinAnim 0.7s linear infinite; }
        @keyframes spinAnim { to{transform:rotate(360deg)} }

        .toast { position:fixed; bottom:28px; right:28px; padding:12px 18px; border-radius:10px; font-size:0.83rem; font-weight:600; color:#fff; z-index:9999; display:flex; align-items:center; gap:8px; box-shadow:0 8px 24px rgba(0,0,0,0.15); animation:toastIn 0.2s ease; }
        @keyframes toastIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        .toast.success { background:#1a5c38; }
        .toast.error { background:#dc2626; }

        @media(max-width:640px) {
          .tm-stats { grid-template-columns:1fr 1fr; }
          .form-row { grid-template-columns:1fr; }
        }
      `}</style>

      <div className="tm-page">
        {/* Stats */}
        <div className="tm-stats">
          {[
            { label: "Total Testimonials", val: totalCount, icon: "ph-quotes", bg: "#e8f5ee", color: "#1a5c38" },
            { label: "Active", val: getActiveCount(), icon: "ph-check-circle", bg: "#eff6ff", color: "#2563eb" },
            { label: "Inactive", val: getInactiveCount(), icon: "ph-pause-circle", bg: "#fef2f2", color: "#dc2626" },
          ].map(s => (
            <div className="tm-stat" key={s.label}>
              <div className="tm-stat-icon" style={{ background: s.bg, color: s.color }}>
                <i className={`ph ${s.icon}`} />
              </div>
              <div>
                <div className="tm-stat-val">{s.val}</div>
                <div className="tm-stat-lbl">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="tm-filters">
          <div className="filter-search">
            <i className="ph ph-magnifying-glass" />
            <input placeholder="Search testimonials…" value={search} onChange={e => setSearch(e.target.value.replace(/^\s+/, ''))} />
          </div>
          <select className="filter-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <button className="btn-add" onClick={openAdd}>
            <i className="ph ph-plus" /> Add Testimonial
          </button>
        </div>

        {/* Table */}
        <div className="tm-table-wrap">
          <div style={{ overflowX: "auto" }}>
            <table className="tm-table">
              <thead>
                <tr>
                  <th>Sr No</th>
                  <th>Customer</th>
                  <th>Testimonial</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="skeleton-row">
                      <td><div className="skeleton" style={{ width: 28, height: 28, borderRadius: 7 }} /></td>
                      <td><div className="skeleton" style={{ width: "60%" }} /></td>
                      <td><div className="skeleton" style={{ width: "80%" }} /></td>
                      <td><div className="skeleton" style={{ width: 80 }} /></td>
                      <td><div className="skeleton" style={{ width: 70 }} /></td>
                      <td><div className="skeleton" style={{ width: 50 }} /></td>
                    </tr>
                  ))
                ) : paginated.length === 0 ? (
                  <tr><td colSpan={6}>
                    <div className="tm-empty">
                      <i className="ph ph-quotes" />
                      <p>No testimonials found. Add your first testimonial to get started.</p>
                    </div>
                  </td></tr>
                ) : paginated.map((row, i) => (
                  <tr key={row.TestimonialKeyID}>
                    <td><div className="sr-no">{(safePage - 1) * PAGE_SIZE + i + 1}</div></td>
                    <td>
                      <div className="customer-cell">
                        <div className="c-name">{row.CustomerName ?? "—"}</div>
                        <div className="c-desig">{row.Designation ?? ""}</div>
                      </div>
                    </td>
                    <td>
                      <div className="testimonial-text" title={row.Testimonial ?? ""}>"{row.Testimonial ?? ""}"</div>
                    </td>
                    <td>
                      <div title={`${row.Rating ?? 0}/5`} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        {renderStars(row.Rating ?? 0)}
                        <span style={{ fontSize: "0.78rem", color: "#555" }}>{row.Rating ?? 0}/5</span>
                      </div>
                    </td>
                    <td>
                      <div className={`toggle-wrap ${statusLoadingId === row.TestimonialKeyID ? "loading" : ""}`}>
                        <label className="toggle">
                          <input type="checkbox" checked={isRowActive(row)} onChange={() => toggleStatus(row)} />
                          <span className="toggle-slider" />
                        </label>
                        <span className={`toggle-lbl ${isRowActive(row) ? "active" : "inactive"}`}>
                          {isRowActive(row) ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="action-btns">
                        <button className="act-btn edit" title="Edit" onClick={() => openEdit(row)}>
                          <i className="ph ph-pencil-simple" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!loading && filtered.length > 0 && (
            <div className="pagination-row">
              <div className="pagination-info">
                Showing <b>{(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)}</b> of <b>{filtered.length}</b> testimonials
              </div>
              <div className="pagination-btns">
                <button className="pg-btn" onClick={() => setPage(safePage - 1)} disabled={safePage <= 1}>
                  <i className="ph ph-caret-left" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => {
                  if (n === 1 || n === totalPages || (n >= safePage - 1 && n <= safePage + 1))
                    return <button key={n} className={`pg-btn ${n === safePage ? "active" : ""}`} onClick={() => setPage(n)}>{n}</button>;
                  if (n === safePage - 2 || n === safePage + 2)
                    return <span key={n} className="pg-dots">…</span>;
                  return null;
                })}
                <button className="pg-btn" onClick={() => setPage(safePage + 1)} disabled={safePage >= totalPages}>
                  <i className="ph ph-caret-right" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Add/Edit Modal */}
        {modal === "form" && (
          <div className="modal-backdrop">
            <div className="modal-box" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>{editKeyID ? "Edit Testimonial" : "Add Testimonial"}</h3>
                <button className="modal-close" onClick={closeModal}><i className="ph ph-x" /></button>
              </div>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Customer Name <span>*</span></label>
                    <input
                      className={`form-control${errors.customerName ? " error" : ""}`}
                      placeholder="e.g. Ramesh Patel"
                      value={form.customerName}
                      maxLength={100}
                      onChange={e => { 
                        const filteredValue = sanitizeText(e.target.value);
                        setForm(f => ({ ...f, customerName: filteredValue })); 
                        setErrors({});
                      }}
                      autoFocus
                    />
                    {errors.customerName && <div className="error-msg">{errors.customerName}</div>}
                    <div style={{ fontSize: "0.7rem", color: "#aaa", marginTop: 2, textAlign: "right" }}>
                      {form.customerName.length}/100
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Designation <span>*</span></label>
                    <input
                      className={`form-control${errors.designation ? " error" : ""}`}
                      placeholder="e.g. Farmer, Maharashtra"
                      value={form.designation}
                      maxLength={30}
                      onChange={e => { 
                        const filteredValue = sanitizeText(e.target.value);
                        setForm(f => ({ ...f, designation: filteredValue })); 
                        setErrors({});
                      }}
                    />
                    {errors.designation && <div className="error-msg">{errors.designation}</div>}
                    <div style={{ fontSize: "0.7rem", color: "#aaa", marginTop: 2, textAlign: "right" }}>
                      {form.designation.length}/30
                    </div>
                  </div>
                </div>
                <div className="form-group">
                  <label>Rating</label>
                  <div className="star-selector">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button key={n} type="button" onClick={() => setForm(f => ({ ...f, rating: n }))}>
                        <span style={{ color: n <= form.rating ? "#f59e0b" : "#ddd" }}>★</span>
                      </button>
                    ))}
                    <span style={{ fontSize: "0.8rem", color: "#555", alignSelf: "center", marginLeft: 4 }}>
                      {form.rating}/5
                    </span>
                  </div>
                </div>
                <div className="form-group">
                  <label>Testimonial <span>*</span></label>
                  <textarea
                    className={`form-control${errors.testimonial ? " error" : ""}`}
                    rows={4}
                    placeholder="Write the customer's testimonial here…"
                    value={form.testimonial}
                    maxLength={200}
                    onChange={e => { 
                      const filteredValue = sanitizeText(e.target.value);
                      setForm(f => ({ ...f, testimonial: filteredValue })); 
                      setErrors({});
                    }}
                    style={{ resize: "vertical" }}
                  />
                  {errors.testimonial && <div className="error-msg">{errors.testimonial}</div>}
                  <div style={{ fontSize: "0.7rem", color: "#aaa", marginTop: 2, textAlign: "right" }}>
                    {form.testimonial.length}/200
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-cancel" onClick={closeModal} disabled={savingLoading}>Cancel</button>
                <button className="btn-save" onClick={handleSave} disabled={savingLoading || !isFormValid()}>
                  {savingLoading ? <><span className="spin" /> Saving…</> : (editKeyID ? "Save Changes" : "Add Testimonial")}
                </button>
              </div>
            </div>
          </div>
        )}

        {toast && (
          <div className={`toast ${toast.type}`}>
            <i className={`ph ${toast.type === "success" ? "ph-check-circle" : "ph-warning-circle"}`} />
            {toast.msg}
          </div>
        )}
      </div>
    </>
  );
}