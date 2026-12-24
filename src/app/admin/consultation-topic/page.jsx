"use client";
import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  ConsultationTopicListApi,
  AddConsultationTopicApi,
  GetConsultationTopicModelApi,
  ChangeConsultationTopicStatusApi,
} from "@/services/ConsultationTopic/consultationTopicService";

const PAGE_SIZE = 5;
const EMPTY = { consultationTopic: "", consultationTopicKeyID: null };

export default function ConsultationTopicPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editKeyID, setEditKeyID] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [errors, setErrors] = useState({});
  const [savingLoading, setSavingLoading] = useState(false);
  const [statusLoadingId, setStatusLoadingId] = useState(null);

  const showToast = (msg, type = "success") => {
    if (type === "success") toast.success(msg);
    else toast.error(msg);
  };

  const fetchList = useCallback(async (keyword = "") => {
    setLoading(true);
    const { data, error } = await ConsultationTopicListApi({ pageNo: 0, pageSize: 1000, searchKeyword: keyword });
    if (data) {
      const list = Array.isArray(data.responseData?.data) ? data.responseData.data
        : Array.isArray(data.data) ? data.data
        : Array.isArray(data) ? data : [];
      setRows(list);
      setTotalCount(data.totalCount ?? list.length ?? 0);
    } else {
      showToast(error || "Failed to load topics.", "error");
      setRows([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchList(""); }, [fetchList]);
  useEffect(() => { const t = setTimeout(() => { setPage(1); fetchList(search); }, 400); return () => clearTimeout(t); }, [search, fetchList]);

  const openAdd = () => {
    setForm(EMPTY);
    setErrors({});
    setEditKeyID(null);
    setModal("form");
  };
  const openEdit = async (row) => {
    const keyID = row.ConsultationTopicKeyID;
    const { data, error } = await GetConsultationTopicModelApi(keyID);
    if (data) {
      const d = data.responseData ?? data;
      setForm({ consultationTopic: d.ConsultationTopic ?? d.consultationTopic ?? row.ConsultationTopic ?? "" });
      setEditKeyID(keyID); setErrors({}); setModal("form");
    } else { showToast(error || "Failed to load topic details.", "error"); }
  };
  const closeModal = () => { setModal(null); setEditKeyID(null); };

  const handleSave = async () => {
    const trimmed = form.consultationTopic.trim();
    if (!trimmed) {
      setErrors({ consultationTopic: "Topic name is required." });
      return;
    }
    if (trimmed.length < 2) {
      setErrors({ consultationTopic: "Topic name must be at least 2 characters." });
      return;
    }
    if (trimmed.length > 100) {
      setErrors({ consultationTopic: "Topic name must not exceed 100 characters." });
      return;
    }

    // ── Duplicate check ──
    const isDuplicate = rows.some(r => {
      const name = (r.ConsultationTopic ?? r.consultationTopic ?? "").toLowerCase();
      const keyID = r.ConsultationTopicKeyID ?? r.consultationTopicKeyID;
      return name === trimmed.toLowerCase() && keyID !== editKeyID;
    });
    if (isDuplicate) {
      setErrors({ consultationTopic: `"${trimmed}" already exists. Please use a different name.` });
      return;
    }

    setSavingLoading(true);
    const payload = editKeyID
      ? { consultationTopicKeyID: editKeyID, consultationTopic: trimmed }
      : { consultationTopicKeyID: null, consultationTopic: trimmed };

    const { data, error } = await AddConsultationTopicApi(payload);
    if (data && (data.statusCode === 200 || data.statusCode === 201)) {
      const msg = data.message ?? data.Message
        ?? (editKeyID ? "Topic updated successfully." : "Topic added successfully.");
      showToast(msg);
      closeModal(); if (!editKeyID) setPage(1); fetchList(search);
    } else {
      showToast(data?.errorMessage ?? data?.message ?? error ?? "Failed to save topic.", "error");
    }
    setSavingLoading(false);
  };

  const toggleStatus = async (row) => {
    const keyID = row.ConsultationTopicKeyID;
    setStatusLoadingId(keyID);
    const { data, error } = await ChangeConsultationTopicStatusApi(keyID);
    if (data) {
      setRows(prev => prev.map(r => r.ConsultationTopicKeyID === keyID ? { ...r, Status: r.Status === 1 ? 0 : 1 } : r));
      showToast("Status updated.");
    } else { showToast(error || "Failed.", "error"); }
    setStatusLoadingId(null);
  };

  const isFormValid = form.consultationTopic.trim().length >= 2 && form.consultationTopic.trim().length <= 100;

  const filtered = Array.isArray(rows)
    ? (filterStatus === "All" ? rows : rows.filter(r => filterStatus === "Active" ? r.Status === 1 : r.Status === 0))
    : [];
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <>
      <Helmet>
        <title>Consultation Topic | Agri Search Admin</title>
      </Helmet>
      <style>{`
        .ct-page { font-family:'Inter','Segoe UI',sans-serif; }
        .progress-wrap { display:none !important; }
        .ct-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-bottom:20px; }
        .ct-stat { background:#fff; border:1px solid #e4ede8; border-radius:10px; padding:16px 18px; display:flex; align-items:center; gap:12px; }
        .ct-stat-icon { width:38px; height:38px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:1.1rem; }
        .ct-stat-val { font-size:1.4rem; font-weight:700; color:#1a2e20; line-height:1; }
        .ct-stat-lbl { font-size:0.73rem; color:#6b7c6b; margin-top:2px; }
        .ct-filters { display:flex; gap:10px; margin-bottom:18px; flex-wrap:wrap; }
        .filter-search { display:flex; align-items:center; gap:8px; background:#fff; border:1.5px solid #dde5d9; border-radius:8px; padding:8px 12px; flex:1; min-width:180px; }
        .filter-search input { border:none; outline:none; font-size:0.85rem; color:#333; background:none; width:100%; }
        .filter-search i { color:#888; font-size:0.9rem; }
        .filter-select { border:1.5px solid #dde5d9; border-radius:8px; padding:8px 14px; font-size:0.85rem; color:#333; background:#fff; outline:none; cursor:pointer; }
        .btn-add { display:flex; align-items:center; gap:7px; background:#1a5c38; color:#fff; border:none; border-radius:8px; padding:10px 18px; font-size:0.85rem; font-weight:600; cursor:pointer; white-space:nowrap; }
        .btn-add:hover { background:#14472b; }
        .ct-table-wrap { background:#fff; border-radius:12px; border:1px solid #e4ede8; overflow:hidden; }
        .ct-table { width:100%; border-collapse:collapse; font-size:0.83rem; }
        .ct-table th { text-align:left; padding:11px 16px; font-size:0.71rem; font-weight:700; color:#6b7c6b; text-transform:uppercase; letter-spacing:0.5px; background:#f9fbf9; border-bottom:1px solid #e4ede8; }
        .ct-table td { padding:13px 16px; color:#333; border-bottom:1px solid #f0f4f0; vertical-align:middle; }
        .ct-table tr:last-child td { border-bottom:none; }
        .ct-table tr:hover td { background:#fafcfa; }
        .sr-no { width:28px; height:28px; background:#f0f9f4; border-radius:7px; display:flex; align-items:center; justify-content:center; font-size:0.75rem; font-weight:700; color:#1a5c38; }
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
        .skeleton { background:linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%); background-size:200% 100%; animation:shimmer 1.2s infinite; border-radius:6px; height:16px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        .ct-empty { text-align:center; padding:56px 20px; color:#aaa; }
        .ct-empty i { font-size:2.5rem; display:block; margin-bottom:10px; }
        .pagination-row { display:flex; align-items:center; justify-content:space-between; padding:14px 16px; border-top:1px solid #f0f4f0; flex-wrap:wrap; gap:10px; }
        .pagination-info { font-size:0.78rem; color:#6b7c6b; }
        .pagination-info b { color:#1a2e20; }
        .pagination-btns { display:flex; align-items:center; gap:4px; }
        .pg-btn { min-width:32px; height:32px; border-radius:7px; border:1.5px solid #e4ede8; background:#fff; font-size:0.82rem; font-weight:600; color:#555; cursor:pointer; display:flex; align-items:center; justify-content:center; padding:0 8px; transition:all 0.15s; }
        .pg-btn:hover:not(:disabled) { border-color:#1a5c38; color:#1a5c38; background:#f0f9f4; }
        .pg-btn.active { background:#1a5c38; border-color:#1a5c38; color:#fff; }
        .pg-btn:disabled { opacity:0.35; cursor:not-allowed; }
        .pg-dots { font-size:0.82rem; color:#aaa; padding:0 4px; }
        .modal-backdrop { position:fixed; inset:0; background:rgba(0,0,0,0.45); z-index:1000; display:flex; align-items:center; justify-content:center; padding:20px; }
        .modal-box { background:#fff; border-radius:14px; width:100%; max-width:440px; box-shadow:0 24px 64px rgba(0,0,0,0.2); overflow:hidden; animation:modalIn 0.18s ease; }
        @keyframes modalIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        .modal-header { padding:18px 22px 14px; border-bottom:1px solid #e4ede8; display:flex; align-items:center; justify-content:space-between; }
        .modal-header h3 { font-size:1rem; font-weight:700; color:#1a2e20; margin:0; }
        .modal-close { width:30px; height:30px; border:none; background:#f3f7f3; border-radius:7px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:#555; }
        .modal-body { padding:20px 22px; }
        .modal-footer { padding:14px 22px; border-top:1px solid #e4ede8; display:flex; justify-content:flex-end; gap:10px; }
        .form-group { margin-bottom:15px; }
        .form-group label { display:block; font-size:0.78rem; font-weight:600; color:#333; margin-bottom:5px; }
        .form-group label .req-star { color:#e53e3e; }
        .form-control { width:100%; border:1.5px solid #dde5d9; border-radius:8px; padding:9px 12px; font-size:0.85rem; color:#333; outline:none; transition:border-color 0.2s,box-shadow 0.2s; font-family:inherit; }
        .form-control:focus { border-color:#1a5c38; box-shadow:0 0 0 3px rgba(26,92,56,0.1); }
        .form-control.error { border-color:#dc2626; }
        .error-msg { font-size:0.73rem; color:#dc2626; margin-top:4px; }
        .btn-cancel { padding:9px 18px; border:1.5px solid #dde5d9; border-radius:8px; background:#fff; font-size:0.85rem; font-weight:600; color:#555; cursor:pointer; }
        .btn-save { padding:9px 20px; border:none; border-radius:8px; background:#1a5c38; color:#fff; font-size:0.85rem; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:7px; }
        .btn-save:hover { background:#14472b; }
        .btn-save:disabled { opacity:0.7; cursor:not-allowed; }
        .spin { width:14px; height:14px; border:2px solid rgba(255,255,255,0.4); border-top-color:#fff; border-radius:50%; animation:spinAnim 0.7s linear infinite; }
        @keyframes spinAnim { to{transform:rotate(360deg)} }
      `}</style>

      <div className="ct-page">
        <div className="ct-stats">
          {[
            { label: "Total Topics", val: totalCount, icon: "ph-chat-dots", bg: "#e8f5ee", color: "#1a5c38" },
            { label: "Active", val: rows.filter(r => r.Status === 1).length, icon: "ph-check-circle", bg: "#eff6ff", color: "#2563eb" },
            { label: "Inactive", val: rows.filter(r => r.Status === 0).length, icon: "ph-pause-circle", bg: "#fef2f2", color: "#dc2626" },
          ].map(s => (
            <div className="ct-stat" key={s.label}>
              <div className="ct-stat-icon" style={{ background: s.bg, color: s.color }}><i className={`ph ${s.icon}`} /></div>
              <div><div className="ct-stat-val">{s.val}</div><div className="ct-stat-lbl">{s.label}</div></div>
            </div>
          ))}
        </div>

        <div className="ct-filters">
          <div className="filter-search">
            <i className="ph ph-magnifying-glass" />
            <input placeholder="Search topics…" value={search} onChange={e => { setSearch(e.target.value.replace(/^\s+/, '')); setPage(1); }} />
          </div>
          <select className="filter-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <button className="btn-add" onClick={openAdd}><i className="ph ph-plus" /> Add Topic</button>
        </div>

        <div className="ct-table-wrap">
          <div style={{ overflowX: "auto" }}>
            <table className="ct-table">
              <thead>
                <tr>
                  <th>Sr No</th>
                  <th>Consultation Topic</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td><div className="skeleton" style={{ width: 28, height: 28, borderRadius: 7 }} /></td>
                    <td><div className="skeleton" style={{ width: "60%" }} /></td>
                    <td><div className="skeleton" style={{ width: 80 }} /></td>
                    <td><div className="skeleton" style={{ width: 60 }} /></td>
                  </tr>
                )) : paginated.length === 0 ? (
                  <tr><td colSpan={4}><div className="ct-empty"><i className="ph ph-chat-dots" /><p>No topics found.</p></div></td></tr>
                ) : paginated.map((row, i) => (
                  <tr key={row.ConsultationTopicKeyID}>
                    <td><div className="sr-no">{(safePage - 1) * PAGE_SIZE + i + 1}</div></td>
                    <td style={{ fontWeight: 600, color: "#1a2e20" }}>{row.ConsultationTopic ?? "—"}</td>
                    <td>
                      <div className={`toggle-wrap ${statusLoadingId === row.ConsultationTopicKeyID ? "loading" : ""}`}>
                        <label className="toggle">
                          <input type="checkbox" checked={row.Status === 1} onChange={() => toggleStatus(row)} />
                          <span className="toggle-slider" />
                        </label>
                        <span className={`toggle-lbl ${row.Status === 1 ? "active" : "inactive"}`}>{row.Status === 1 ? "Active" : "Inactive"}</span>
                      </div>
                    </td>
                    <td>
                      <div className="action-btns">
                        <button className="act-btn edit" title="Edit" onClick={() => openEdit(row)}><i className="ph ph-pencil-simple" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!loading && filtered.length > 0 && (
            <div className="pagination-row">
              <div className="pagination-info">Showing <b>{(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)}</b> of <b>{filtered.length}</b> topics</div>
              <div className="pagination-btns">
                <button className="pg-btn" onClick={() => setPage(safePage - 1)} disabled={safePage <= 1}><i className="ph ph-caret-left" /></button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => {
                  if (n === 1 || n === totalPages || (n >= safePage - 1 && n <= safePage + 1))
                    return <button key={n} className={`pg-btn ${n === safePage ? "active" : ""}`} onClick={() => setPage(n)}>{n}</button>;
                  if (n === safePage - 2 || n === safePage + 2) return <span key={n} className="pg-dots">…</span>;
                  return <span key={n} style={{ display: "none" }} />;
                })}
                <button className="pg-btn" onClick={() => setPage(safePage + 1)} disabled={safePage >= totalPages}><i className="ph ph-caret-right" /></button>
              </div>
            </div>
          )}
        </div>

        {modal === "form" && (
          <div className="modal-backdrop">
            <div className="modal-box" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>{editKeyID ? "Edit Topic" : "Add Topic"}</h3>
                <button className="modal-close" onClick={closeModal}><i className="ph ph-x" /></button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label>Consultation Topic <span className="req-star">*</span></label>
                  <input
                    className={`form-control${errors.consultationTopic ? " error" : ""}`}
                    placeholder="e.g. Soil Health & Nutrition"
                    value={form.consultationTopic}
                    maxLength={100}
                    onChange={e => {
                      const v = e.target.value.replace(/^\s+/, '').slice(0, 100);
                      setForm(f => ({
                        ...f,
                        consultationTopic: v,
                        consultationTopicKeyID: editKeyID ? f.consultationTopicKeyID : null // Keep null for new entries
                      }));
                      setErrors({});
                    }}
                    onKeyDown={e => { if (e.key === " " && form.consultationTopic.length === 0) e.preventDefault(); }}
                    autoFocus
                  />
                  {errors.consultationTopic && <div className="error-msg">{errors.consultationTopic}</div>}
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-cancel" onClick={closeModal} disabled={savingLoading}>Cancel</button>
                <button className="btn-save" onClick={handleSave} disabled={savingLoading || !isFormValid}>
                  {savingLoading ? <><span className="spin" /> Saving…</> : (editKeyID ? "Save Changes" : "Add Topic")}
                </button>
              </div>
            </div>
          </div>
        )}

        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          draggable
          theme="colored"
        />
      </div>
    </>
  );
}