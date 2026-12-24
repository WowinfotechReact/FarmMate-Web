"use client";
import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  CategoryListApi,
  AddCategoryApi,
  GetCategoryModelApi,
  ChangeCategoryStatusApi,
} from "@/services/Category/categoryService";

const EMPTY = { category: "" };
const PAGE_SIZE = 5;

export default function CategoryMasterPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editKeyID, setEditKeyID] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [errors, setErrors] = useState({});
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [savingLoading, setSavingLoading] = useState(false);
  const [statusLoadingId, setStatusLoadingId] = useState(null);

  const showToast = (msg, type = "success") => {
    if (type === "success") toast.success(msg);
    else toast.error(msg);
  };

  // ── Fetch list — load all, paginate client-side ──
  const fetchList = useCallback(async (keyword = "") => {
    setLoading(true);
    const { data, error } = await CategoryListApi({
      pageNo: 0,
      pageSize: 1000,
      searchKeyword: keyword,
    });
    if (data) {
      // API shape: { statusCode, totalCount, responseData: { data: [...] } }
      const list = Array.isArray(data.responseData?.data) ? data.responseData.data : [];
      setRows(list);
      setTotalCount(data.totalCount ?? list.length ?? 0);
    } else {
      showToast(error || "Failed to load categories.", "error");
      setRows([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchList(""); }, [fetchList]);

  // ── Search with debounce ──
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchList(search); }, 400);
    return () => clearTimeout(t);
  }, [search, fetchList]);

  // ── Open Add ──
  const openAdd = () => {
    setForm(EMPTY);
    setErrors({});
    setEditKeyID(null);
    setModal("form");
  };

  // ── Open Edit — fetch model first ──
  const openEdit = async (row) => {
    const keyID = row.CategoryKeyID;
    const { data, error } = await GetCategoryModelApi(keyID);
    if (data) {
      // API model response shape — adjust if needed
      const modelData = data.responseData ?? data;
      setForm({ category: modelData.Category ?? modelData.category ?? row.Category ?? "" });
      setEditKeyID(keyID);
      setErrors({});
      setModal("form");
    } else {
      showToast(error || "Failed to load category details.", "error");
    }
  };

  const closeModal = () => {
    setModal(null);
    setEditKeyID(null);
  };

  // ── Validate ──
  const validate = () => {
    const e = {};
    if (!form.category.trim()) {
      e.category = "Category name is required.";
    } else if (form.category.trim().length < 2) {
      e.category = "Category name must be at least 2 characters.";
    } else if (form.category.trim().length > 50) {
      e.category = "Category name must not exceed 50 characters.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const isFormValid = form.category.trim().length >= 2 && form.category.trim().length <= 50;

  // ── Save (Add / Edit) ──
  const handleSave = async () => {
    if (!validate()) return;

    const trimmed = form.category.trim().toLowerCase();

    // ── Duplicate check — client-side against already loaded rows ──
    const isDuplicate = rows.some(r => {
      const name = (r.Category ?? r.category ?? "").toLowerCase();
      const keyID = r.CategoryKeyID ?? r.categoryKeyID;
      // Skip the current row when editing
      return name === trimmed && keyID !== editKeyID;
    });

    if (isDuplicate) {
      setErrors({ category: `"${form.category.trim()}" already exists. Please use a different name.` });
      return;
    }

    setSavingLoading(true);
    const { data, error } = await AddCategoryApi({
      categoryKeyID: editKeyID ?? null,
      category: form.category.trim(),
    });
    if (data && (data.statusCode === 200 || data.statusCode === 201)) {
      // Show API message or fallback
      const msg = data.message ?? data.Message
        ?? (editKeyID ? "Category updated successfully." : "Category added successfully.");
      showToast(msg);
      closeModal();
      if (!editKeyID) setPage(1);
      fetchList(search);
    } else {
      // API may also return a duplicate error message
      const errMsg = data?.errorMessage ?? data?.message ?? error ?? "Failed to save category.";
      showToast(errMsg, "error");
    }
    setSavingLoading(false);
  };

  // ── Toggle status ──
  const toggleStatus = async (row) => {
    const keyID = row.CategoryKeyID;
    setStatusLoadingId(keyID);
    const { data, error } = await ChangeCategoryStatusApi(keyID);
    if (data) {
      // Toggle Status locally: 1 → 0 or 0 → 1
      setRows(prev =>
        prev.map(r =>
          r.CategoryKeyID === keyID
            ? { ...r, Status: r.Status === 1 ? 0 : 1 }
            : r
        )
      );
      showToast("Status updated.");
    } else {
      showToast(error || "Failed to change status.", "error");
    }
    setStatusLoadingId(null);
  };

  // ── Active / Inactive counts from loaded rows ──
  const getActiveCount = () => rows.filter(r => r.Status === 1).length;
  const getInactiveCount = () => rows.filter(r => r.Status === 0).length;

  // ── Client-side status filter ──
  const filtered = Array.isArray(rows)
    ? (filterStatus === "All"
        ? rows
        : rows.filter(r =>
            filterStatus === "Active" ? r.Status === 1 : r.Status === 0
          ))
    : [];

  // Pagination — client-side slice of filtered rows
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // ── Helper: is row active (Status: 1 = active, 0 = inactive) ──
  const isRowActive = (row) => row.Status === 1;

  // ── Get category name ──
  const getRowName = (row) => row.Category ?? "—";

  // ── Get row key ──
  const getRowKey = (row) => row.CategoryKeyID;

  return (
    <>
      <Helmet>
        <title>Category Master | Agri Search Admin</title>
      </Helmet>
      <style>{`
        .cm-page { font-family:'Inter','Segoe UI',sans-serif; }

        /* Hide the global scroll-to-top button on this page */
        .progress-wrap { display: none !important; }

        /* Keep everything within the viewport — no extra scroll */
        .cm-page {
          display: flex;
          flex-direction: column;
          height: 100%;
          overflow: hidden;
        }
        .cm-body {
          flex: 1;
          overflow-y: auto;
          min-height: 0;
        }

        /* Header */
        .cm-header { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:22px; flex-wrap:wrap; gap:12px; }
        .cm-header h2 { font-size:1.3rem; font-weight:700; color:#1a2e20; margin:0 0 3px; }
        .cm-header p { font-size:0.8rem; color:#6b7c6b; margin:0; }
        .btn-primary { display:flex; align-items:center; gap:7px; background:#1a5c38; color:#fff; border:none; border-radius:8px; padding:10px 18px; font-size:0.85rem; font-weight:600; cursor:pointer; transition:background 0.15s; white-space:nowrap; }
        .btn-primary:hover { background:#14472b; }

        /* Stats */
        .cm-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-bottom:20px; }
        .cm-stat { background:#fff; border:1px solid #e4ede8; border-radius:10px; padding:16px 18px; display:flex; align-items:center; gap:12px; }
        .cm-stat-icon { width:38px; height:38px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:1.1rem; flex-shrink:0; }
        .cm-stat-val { font-size:1.4rem; font-weight:700; color:#1a2e20; line-height:1; }
        .cm-stat-lbl { font-size:0.73rem; color:#6b7c6b; margin-top:2px; }

        /* Filters */
        .cm-filters { display:flex; gap:10px; margin-bottom:18px; flex-wrap:wrap; }
        .filter-search { display:flex; align-items:center; gap:8px; background:#fff; border:1.5px solid #dde5d9; border-radius:8px; padding:8px 12px; flex:1; min-width:180px; }
        .filter-search input { border:none; outline:none; font-size:0.85rem; color:#333; background:none; width:100%; }
        .filter-search input::placeholder { color:#aaa; }
        .filter-search i { color:#888; font-size:0.9rem; flex-shrink:0; }
        .filter-select { border:1.5px solid #dde5d9; border-radius:8px; padding:8px 14px; font-size:0.85rem; color:#333; background:#fff; outline:none; cursor:pointer; }
        .btn-add { display:flex; align-items:center; gap:7px; background:#1a5c38; color:#fff; border:none; border-radius:8px; padding:10px 18px; font-size:0.85rem; font-weight:600; cursor:pointer; transition:background 0.15s; white-space:nowrap; }
        .btn-add:hover { background:#14472b; }
        .btn-add i { font-size:1rem; }

        /* Table */
        .cm-table-wrap { background:#fff; border-radius:12px; border:1px solid #e4ede8; overflow:hidden; }
        .cm-table { width:100%; border-collapse:collapse; font-size:0.83rem; }
        .cm-table th { text-align:left; padding:11px 16px; font-size:0.71rem; font-weight:700; color:#6b7c6b; text-transform:uppercase; letter-spacing:0.5px; background:#f9fbf9; border-bottom:1px solid #e4ede8; }
        .cm-table td { padding:13px 16px; color:#333; border-bottom:1px solid #f0f4f0; vertical-align:middle; }
        .cm-table tr:last-child td { border-bottom:none; }
        .cm-table tr:hover td { background:#fafcfa; }
        .cm-table th:nth-child(1), .cm-table td:nth-child(1) { width:52px; }

        .sr-no { width:28px; height:28px; background:#f0f9f4; border-radius:7px; display:flex; align-items:center; justify-content:center; font-size:0.75rem; font-weight:700; color:#1a5c38; }

        /* Toggle */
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

        /* Action btns */
        .action-btns { display:flex; gap:6px; }
        .act-btn { width:30px; height:30px; border-radius:7px; border:1.5px solid #e4ede8; background:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:0.9rem; transition:all 0.15s; }
        .act-btn.edit { color:#1a5c38; }
        .act-btn.del { color:#dc2626; }
        .act-btn:hover { border-color:currentColor; background:#f9f9f9; }

        /* Skeleton loader */
        .skeleton-row td { padding:13px 16px; }
        .skeleton { background:linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%); background-size:200% 100%; animation:shimmer 1.2s infinite; border-radius:6px; height:16px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

        /* Empty */
        .cm-empty { text-align:center; padding:56px 20px; color:#aaa; }
        .cm-empty i { font-size:2.5rem; display:block; margin-bottom:10px; }
        .cm-empty p { font-size:0.85rem; }

        /* Pagination */
        .pagination-row { display:flex; align-items:center; justify-content:space-between; padding:14px 16px; border-top:1px solid #f0f4f0; background:#fff; flex-wrap:wrap; gap:10px; }
        .pagination-info { font-size:0.78rem; color:#6b7c6b; }
        .pagination-info b { color:#1a2e20; }
        .pagination-btns { display:flex; align-items:center; gap:4px; }
        .pg-btn { min-width:32px; height:32px; border-radius:7px; border:1.5px solid #e4ede8; background:#fff; font-size:0.82rem; font-weight:600; color:#555; cursor:pointer; display:flex; align-items:center; justify-content:center; padding:0 8px; transition:all 0.15s; }
        .pg-btn:hover:not(:disabled) { border-color:#1a5c38; color:#1a5c38; background:#f0f9f4; }
        .pg-btn.active { background:#1a5c38; border-color:#1a5c38; color:#fff; }
        .pg-btn:disabled { opacity:0.35; cursor:not-allowed; }
        .pg-dots { font-size:0.82rem; color:#aaa; padding:0 4px; display:flex; align-items:center; }

        /* Modal */
        .modal-backdrop { position:fixed; inset:0; background:rgba(0,0,0,0.45); z-index:1000; display:flex; align-items:center; justify-content:center; padding:20px; }
        .modal-box { background:#fff; border-radius:14px; width:100%; max-width:440px; box-shadow:0 24px 64px rgba(0,0,0,0.2); animation:modalIn 0.18s ease; overflow:hidden; }
        @keyframes modalIn { from{opacity:0;transform:translateY(14px) scale(0.98)} to{opacity:1;transform:translateY(0) scale(1)} }
        .modal-header { padding:18px 22px 14px; border-bottom:1px solid #e4ede8; display:flex; align-items:center; justify-content:space-between; }
        .modal-header h3 { font-size:1rem; font-weight:700; color:#1a2e20; margin:0; }
        .modal-close { width:30px; height:30px; border:none; background:#f3f7f3; border-radius:7px; cursor:pointer; font-size:1rem; display:flex; align-items:center; justify-content:center; color:#555; }
        .modal-close:hover { background:#e4ede8; }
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
        .btn-cancel:hover { background:#f3f7f3; }
        .btn-save { padding:9px 20px; border:none; border-radius:8px; background:#1a5c38; color:#fff; font-size:0.85rem; font-weight:600; cursor:pointer; transition:background 0.15s; display:flex; align-items:center; gap:7px; }
        .btn-save:hover { background:#14472b; }
        .btn-save:disabled { opacity:0.7; cursor:not-allowed; }

        /* Delete modal */
        .del-modal { max-width:380px; }
        .del-body { padding:28px 22px; text-align:center; }
        .del-icon { width:54px; height:54px; background:#fef2f2; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:1.5rem; color:#dc2626; margin:0 auto 14px; }
        .del-body h4 { font-size:1rem; font-weight:700; color:#1a2e20; margin:0 0 7px; }
        .del-body p { font-size:0.82rem; color:#666; margin:0; }
        .btn-del { padding:9px 20px; border:none; border-radius:8px; background:#dc2626; color:#fff; font-size:0.85rem; font-weight:600; cursor:pointer; }
        .btn-del:hover { background:#b91c1c; }

        /* Spinner */
        .spin { width:14px; height:14px; border:2px solid rgba(255,255,255,0.4); border-top-color:#fff; border-radius:50%; animation:spinAnim 0.7s linear infinite; }
        @keyframes spinAnim { to{transform:rotate(360deg)} }

        @media(max-width:640px) {
          .cm-stats { grid-template-columns:1fr 1fr; }
        }
      `}</style>

      <div className="cm-page">
        <div className="cm-body">

        {/* Header */}
        <div className="cm-header">
          <div>
            {/* <h2>Category Master</h2> */}
            <p>Manage product categories across your store</p>
          </div>
        </div>

        {/* Stats */}
        <div className="cm-stats">
          {[
            { label: "Total Categories", val: totalCount, icon: "ph-tag", bg: "#e8f5ee", color: "#1a5c38" },
            { label: "Active", val: getActiveCount(), icon: "ph-check-circle", bg: "#eff6ff", color: "#2563eb" },
            { label: "Inactive", val: getInactiveCount(), icon: "ph-pause-circle", bg: "#fef2f2", color: "#dc2626" },
          ].map(s => (
            <div className="cm-stat" key={s.label}>
              <div className="cm-stat-icon" style={{ background: s.bg, color: s.color }}>
                <i className={`ph ${s.icon}`} />
              </div>
              <div>
                <div className="cm-stat-val">{s.val}</div>
                <div className="cm-stat-lbl">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="cm-filters">
          <div className="filter-search">
            <i className="ph ph-magnifying-glass" />
            <input
              placeholder="Search categories…"
              value={search}
              onChange={e => setSearch(e.target.value.replace(/^\s+/, ''))}
            />
          </div>
          <select
            className="filter-select"
            value={filterStatus}
            onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <button className="btn-add" onClick={openAdd}>
            <i className="ph ph-plus" /> Add Category
          </button>
        </div>

        {/* Table */}
        <div className="cm-table-wrap">
          <div style={{ overflowX: "auto" }}>
            <table className="cm-table">
              <thead>
                <tr>
                  <th>Sr No</th>
                  <th>Category Name</th>
                  {/* <th>Description</th> */}
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  // Skeleton rows
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="skeleton-row">
                      <td><div className="skeleton" style={{ width: 28, height: 28, borderRadius: 7 }} /></td>
                      <td><div className="skeleton" style={{ width: "60%" }} /></td>
                      <td><div className="skeleton" style={{ width: 80 }} /></td>
                      <td><div className="skeleton" style={{ width: 60 }} /></td>
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={4}>
                    <div className="cm-empty">
                      <i className="ph ph-tag" />
                      <p>No categories found. Add your first category to get started.</p>
                    </div>
                  </td></tr>
                ) : (
                  paginated.map((row, i) => (
                    <tr key={getRowKey(row)}>
                      <td><div className="sr-no">{(safePage - 1) * PAGE_SIZE + i + 1}</div></td>
                      <td style={{ fontWeight: 600, color: "#1a2e20" }}>{getRowName(row)}</td>
                      {/* <td style={{ color: "#666", fontSize: "0.8rem" }}>{row.description || "—"}</td> */}
                      <td>
                        <div className={`toggle-wrap ${statusLoadingId === getRowKey(row) ? "loading" : ""}`}>
                          <label className="toggle">
                            <input
                              type="checkbox"
                              checked={isRowActive(row)}
                              onChange={() => toggleStatus(row)}
                            />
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
                          {/* Delete not in API spec — commented out
                          <button className="act-btn del" title="Delete" onClick={() => openDelete(getRowKey(row))}>
                            <i className="ph ph-trash" />
                          </button> */}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && filtered.length > 0 && (
            <div className="pagination-row">
              <div className="pagination-info">
                Showing <b>{(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)}</b> of <b>{filtered.length}</b> categories
              </div>
              <div className="pagination-btns">
                {/* Prev */}
                <button
                  className="pg-btn"
                  onClick={() => setPage(safePage - 1)}
                  disabled={safePage <= 1}
                >
                  <i className="ph ph-caret-left" />
                </button>

                {/* Page numbers */}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => {
                  if (n === 1 || n === totalPages || (n >= safePage - 1 && n <= safePage + 1)) {
                    return (
                      <button
                        key={n}
                        className={`pg-btn ${n === safePage ? "active" : ""}`}
                        onClick={() => setPage(n)}
                      >
                        {n}
                      </button>
                    );
                  }
                  if (n === safePage - 2 || n === safePage + 2) {
                    return <span key={n} className="pg-dots">…</span>;
                  }
                  return null;
                })}

                {/* Next */}
                <button
                  className="pg-btn"
                  onClick={() => setPage(safePage + 1)}
                  disabled={safePage >= totalPages}
                >
                  <i className="ph ph-caret-right" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Add / Edit Modal — Category name only ── */}
        {modal === "form" && (
          <div className="modal-backdrop">
            <div className="modal-box" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>{editKeyID ? "Edit Category" : "Add Category"}</h3>
                <button className="modal-close" onClick={closeModal}><i className="ph ph-x" /></button>
              </div>
              <div className="modal-body">

                {/* Category Name — only field */}
                <div className="form-group">
                  <label>Category Name <span className="req-star">*</span></label>
                  <input
                    className={`form-control${errors.category ? " error" : ""}`}
                    placeholder="e.g. Biofertilizer"
                    value={form.category}
                    maxLength={50}
                    onChange={e => { setForm(f => ({ ...f, category: e.target.value.replace(/^\s+/, '').slice(0, 50) })); setErrors({}); }}
                    autoFocus
                  />
                  {errors.category && <div className="error-msg">{errors.category}</div>}
                </div>

                {/* Description — commented out as per requirement
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="Brief description of this category…"
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    style={{ resize: "vertical" }}
                  />
                </div> */}

                {/* Status — managed via toggle on table, not in add form
                <div className="form-group">
                  <label>Status</label>
                  <select className="form-control" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div> */}

              </div>
              <div className="modal-footer">
                <button className="btn-cancel" onClick={closeModal} disabled={savingLoading}>Cancel</button>
                <button className="btn-save" onClick={handleSave} disabled={savingLoading || !isFormValid}>
                  {savingLoading ? <><span className="spin" /> Saving…</> : (editKeyID ? "Save Changes" : "Add Category")}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Modal — no delete API in spec, kept commented
        {modal === "delete" && (
          <div className="modal-backdrop" onClick={closeModal}>
            <div className="modal-box del-modal" onClick={e => e.stopPropagation()}>
              <div className="del-body">
                <div className="del-icon"><i className="ph ph-trash" /></div>
                <h4>Delete Category?</h4>
                <p>This category will be permanently removed. Products linked to it may be affected.</p>
              </div>
              <div className="modal-footer">
                <button className="btn-cancel" onClick={closeModal}>Cancel</button>
                <button className="btn-del" onClick={handleDelete}>Yes, Delete</button>
              </div>
            </div>
          </div>
        )} */}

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
      </div>
    </>
  );
}