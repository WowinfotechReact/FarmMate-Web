"use client";
import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import {
  BannerListApi,
  AddBannerApi,
  GetBannerModelApi,
  ChangeBannerStatusApi,
} from "@/services/Banner/bannerService";

const EMPTY_FORM = { bannerTitle: "", ctaLabel: "", bannerImage: null };
const PAGE_SIZE = 5;

export default function BannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editKeyID, setEditKeyID] = useState(null);
  const [previewBanner, setPreviewBanner] = useState(null);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [imagePreview, setImagePreview] = useState(null);
  const [savingLoading, setSavingLoading] = useState(false);
  const [statusLoadingId, setStatusLoadingId] = useState(null);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Fetch list ──
  const fetchList = useCallback(async (pageNo = 0, keyword = "") => {
    setLoading(true);
    const { data, error } = await BannerListApi({ pageNo, pageSize: PAGE_SIZE, searchKeyword: keyword });
    if (data) {
      const list = Array.isArray(data.responseData?.data) ? data.responseData.data
        : Array.isArray(data.data) ? data.data
        : Array.isArray(data) ? data : [];
      setBanners(list);
      setTotalCount(data.totalCount ?? data.total ?? list.length ?? 0);
    } else {
      showToast(error || "Failed to load banners.", "error");
      setBanners([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchList(0, ""); }, [fetchList]);

  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchList(0, search); }, 400);
    return () => clearTimeout(t);
  }, [search, fetchList]);

  // ── Open Add ──
  const openAdd = () => {
    setForm(EMPTY_FORM);
    setImagePreview(null);
    setEditKeyID(null);
    setModal("form");
  };

  // ── Open Edit ──
  const openEdit = async (row) => {
    const keyID = row.BannerKeyID;
    const { data, error } = await GetBannerModelApi(keyID);
    if (data) {
      const d = data.responseData ?? data;
      setForm({
        bannerTitle: d.BannerTitle ?? d.bannerTitle ?? row.BannerTitle ?? "",
        ctaLabel: d.CTALabel ?? d.ctaLabel ?? row.CTALabel ?? row.CtaLabel ?? "",
        bannerImage: null,
      });
      setImagePreview(d.BannerImage ?? d.bannerImage ?? row.BannerImage ?? null);
      setEditKeyID(keyID);
      setModal("form");
    } else {
      showToast(error || "Failed to load banner details.", "error");
    }
  };

  const openPreview = (banner) => { setPreviewBanner(banner); setModal("preview"); };

  const closeModal = () => {
    setModal(null);
    setEditKeyID(null);
    setPreviewBanner(null);
    setImagePreview(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImagePreview(URL.createObjectURL(file));
    setForm(f => ({ ...f, bannerImage: file }));
  };

  // ── Check if form is valid ──
  const isFormValid = () => {
    return form.bannerTitle.trim() !== "" && 
           form.ctaLabel.trim() !== "" && 
           (form.bannerImage !== null || imagePreview !== null);
  };

  // ── Save ──
  const handleSave = async () => {
    if (!form.bannerTitle.trim()) return showToast("Banner title is required.", "error");
    if (!form.ctaLabel.trim()) return showToast("CTA Label is required.", "error");
    if (!form.bannerImage && !imagePreview) return showToast("Banner image is required.", "error");
    
    setSavingLoading(true);
    const { data, error } = await AddBannerApi({
      bannerKeyID: editKeyID ?? null,
      bannerTitle: form.bannerTitle.trim(),
      ctaLabel: form.ctaLabel.trim(),
      bannerImage: form.bannerImage,
    });
    if (data) {
      showToast(editKeyID ? "Banner updated successfully." : "Banner added successfully.");
      closeModal();
      fetchList(editKeyID ? page - 1 : 0, search);
      if (!editKeyID) setPage(1);
    } else {
      showToast(error || "Failed to save banner.", "error");
    }
    setSavingLoading(false);
  };

  // ── Toggle status ──
  const toggleStatus = async (row) => {
    const keyID = row.BannerKeyID;
    setStatusLoadingId(keyID);
    const { data, error } = await ChangeBannerStatusApi(keyID);
    if (data) {
      setBanners(prev => prev.map(b => b.BannerKeyID === keyID ? { ...b, Status: b.Status === 1 ? 0 : 1 } : b));
      showToast("Status updated.");
    } else {
      showToast(error || "Failed to change status.", "error");
    }
    setStatusLoadingId(null);
  };

  const isActive = (row) => row.Status === 1;
  const getActiveCount = () => banners.filter(b => b.Status === 1).length;
  const getInactiveCount = () => banners.filter(b => b.Status === 0).length;

  const filtered = Array.isArray(banners)
    ? (filterStatus === "All" ? banners : banners.filter(b => filterStatus === "Active" ? b.Status === 1 : b.Status === 0))
    : [];

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const isFormOpen = modal === "form";

  return (
    <>
      <Helmet>
        <title>Banners | Agri Search Admin</title>
      </Helmet>
      <style>{`
        .bn-page { font-family:'Inter','Segoe UI',sans-serif; }
        .progress-wrap { display:none !important; }

        /* Stats */
        .bn-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-bottom:20px; }
        .bn-stat { background:#fff; border:1px solid #e4ede8; border-radius:10px; padding:16px 18px; display:flex; align-items:center; gap:12px; }
        .bn-stat-icon { width:38px; height:38px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:1.1rem; flex-shrink:0; }
        .bn-stat-val { font-size:1.4rem; font-weight:700; color:#1a2e20; line-height:1; }
        .bn-stat-lbl { font-size:0.73rem; color:#6b7c6b; margin-top:2px; }

        /* Filters */
        .bn-filters { display:flex; gap:10px; margin-bottom:18px; flex-wrap:wrap; }
        .filter-search { display:flex; align-items:center; gap:8px; background:#fff; border:1.5px solid #dde5d9; border-radius:8px; padding:8px 12px; flex:1; min-width:180px; }
        .filter-search input { border:none; outline:none; font-size:0.85rem; color:#333; background:none; width:100%; }
        .filter-search input::placeholder { color:#aaa; }
        .filter-search i { color:#888; font-size:0.9rem; }
        .filter-select { border:1.5px solid #dde5d9; border-radius:8px; padding:8px 14px; font-size:0.85rem; color:#333; background:#fff; outline:none; cursor:pointer; }
        .btn-add { display:flex; align-items:center; gap:7px; background:#1a5c38; color:#fff; border:none; border-radius:8px; padding:10px 18px; font-size:0.85rem; font-weight:600; cursor:pointer; transition:background 0.15s; white-space:nowrap; }
        .btn-add:hover { background:#14472b; }
        .btn-add:disabled { opacity:0.5; cursor:not-allowed; }

        /* Table */
        .bn-table-wrap { background:#fff; border-radius:12px; border:1px solid #e4ede8; overflow:hidden; }
        .bn-table { width:100%; border-collapse:collapse; font-size:0.83rem; }
        .bn-table th { text-align:left; padding:11px 16px; font-size:0.71rem; font-weight:700; color:#6b7c6b; text-transform:uppercase; letter-spacing:0.5px; background:#f9fbf9; border-bottom:1px solid #e4ede8; }
        .bn-table td { padding:13px 16px; color:#333; border-bottom:1px solid #f0f4f0; vertical-align:middle; }
        .bn-table tr:last-child td { border-bottom:none; }
        .bn-table tr:hover td { background:#fafcfa; }

        .bn-thumb { width:72px; height:40px; border-radius:6px; background:#e8f5ee; display:flex; align-items:center; justify-content:center; color:#1a5c38; font-size:1rem; border:1px solid #dde5d9; flex-shrink:0; overflow:hidden; }
        .bn-thumb img { width:100%; height:100%; object-fit:cover; }
        .bn-title-cell { display:flex; align-items:center; gap:10px; }
        .bn-title-text .t-main { font-weight:600; color:#1a2e20; font-size:0.85rem; }
        .bn-title-text .t-sub { font-size:0.75rem; color:#888; margin-top:1px; }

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

        /* Actions */
        .action-btns { display:flex; gap:6px; }
        .act-btn { width:30px; height:30px; border-radius:7px; border:1.5px solid #e4ede8; background:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:0.9rem; transition:all 0.15s; }
        .act-btn.view { color:#2563eb; }
        .act-btn.edit { color:#1a5c38; }
        .act-btn:hover { border-color:currentColor; background:#f9f9f9; }

        /* Skeleton */
        .skeleton-row td { padding:13px 16px; }
        .skeleton { background:linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%); background-size:200% 100%; animation:shimmer 1.2s infinite; border-radius:6px; height:16px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

        /* Empty */
        .bn-empty { text-align:center; padding:56px 20px; color:#aaa; }
        .bn-empty i { font-size:2.5rem; display:block; margin-bottom:10px; }
        .bn-empty p { font-size:0.85rem; }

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
        .modal-box { background:#fff; border-radius:14px; width:100%; max-width:520px; max-height:90vh; overflow-y:auto; box-shadow:0 24px 64px rgba(0,0,0,0.2); animation:modalIn 0.18s ease; }
        @keyframes modalIn { from{opacity:0;transform:translateY(14px) scale(0.98)} to{opacity:1;transform:translateY(0) scale(1)} }
        .modal-header { padding:18px 22px 14px; border-bottom:1px solid #e4ede8; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; background:#fff; z-index:1; }
        .modal-header h3 { font-size:1rem; font-weight:700; color:#1a2e20; margin:0; }
        .modal-close { width:30px; height:30px; border:none; background:#f3f7f3; border-radius:7px; cursor:pointer; font-size:1rem; display:flex; align-items:center; justify-content:center; color:#555; }
        .modal-close:hover { background:#e4ede8; }
        .modal-body { padding:20px 22px; }
        .modal-footer { padding:14px 22px; border-top:1px solid #e4ede8; display:flex; justify-content:flex-end; gap:10px; position:sticky; bottom:0; background:#fff; }
        .form-group { margin-bottom:15px; }
        .form-group label { display:block; font-size:0.78rem; font-weight:600; color:#333; margin-bottom:5px; }
        .form-group label .required { color:#e53e3e; margin-left:2px; }
        .form-control { width:100%; border:1.5px solid #dde5d9; border-radius:8px; padding:9px 12px; font-size:0.85rem; color:#333; outline:none; transition:border-color 0.2s,box-shadow 0.2s; font-family:inherit; }
        .form-control:focus { border-color:#1a5c38; box-shadow:0 0 0 3px rgba(26,92,56,0.1); }

        /* Image upload */
        .img-upload-area { border:2px dashed #c3e6d0; border-radius:10px; padding:20px; text-align:center; cursor:pointer; transition:border-color 0.2s,background 0.2s; position:relative; overflow:hidden; }
        .img-upload-area:hover { border-color:#1a5c38; background:#f0f9f4; }
        .img-upload-area input { position:absolute; inset:0; opacity:0; cursor:pointer; }
        .img-upload-area i { font-size:1.6rem; color:#1a5c38; display:block; margin-bottom:6px; }
        .img-upload-area p { font-size:0.78rem; color:#6b7c6b; margin:0; }
        .img-preview { width:100%; height:120px; object-fit:cover; border-radius:8px; margin-bottom:8px; }

        .btn-cancel { padding:9px 18px; border:1.5px solid #dde5d9; border-radius:8px; background:#fff; font-size:0.85rem; font-weight:600; color:#555; cursor:pointer; }
        .btn-cancel:hover { background:#f3f7f3; }
        .btn-save { padding:9px 20px; border:none; border-radius:8px; background:#1a5c38; color:#fff; font-size:0.85rem; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:7px; }
        .btn-save:hover:not(:disabled) { background:#14472b; }
        .btn-save:disabled { opacity:0.5; cursor:not-allowed; }
        .spin { width:14px; height:14px; border:2px solid rgba(255,255,255,0.4); border-top-color:#fff; border-radius:50%; animation:spinAnim 0.7s linear infinite; }
        @keyframes spinAnim { to{transform:rotate(360deg)} }

        /* Preview modal */
        .preview-modal { max-width:640px; }
        .preview-banner { background:linear-gradient(135deg, #f0f4f0, #e8f0e8); border-radius:10px; padding:40px 36px; min-height:160px; display:flex; flex-direction:column; justify-content:center; margin-bottom:16px; position:relative; overflow:hidden; border:1px solid #dde5d9; }
        .preview-banner img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:0.4; border-radius:10px; }
        .preview-banner h2 { font-size:1.4rem; font-weight:700; margin:0 0 6px; position:relative; color:#1a2e20; }
        .preview-cta { display:inline-block; background:#1a5c38; color:#fff; padding:7px 18px; border-radius:20px; font-size:0.82rem; font-weight:700; position:relative; width:fit-content; margin-top:12px; }

        /* Toast - Top Right */
        .toast-container { position:fixed; top:20px; right:20px; z-index:9999; display:flex; flex-direction:column; gap:8px; max-width:400px; width:100%; }
        .toast { padding:14px 20px; border-radius:10px; font-size:0.85rem; font-weight:600; color:#fff; display:flex; align-items:center; gap:10px; box-shadow:0 8px 24px rgba(0,0,0,0.15); animation:toastIn 0.3s ease; }
        @keyframes toastIn { from{opacity:0;transform:translateY(-20px)} to{opacity:1;transform:translateY(0)} }
        .toast.success { background:#1a5c38; }
        .toast.error { background:#dc2626; }
        .toast i { font-size:1.2rem; }

        @media(max-width:640px) { .bn-stats { grid-template-columns:1fr 1fr; } }
      `}</style>

      <div className="bn-page">

        {/* Stats */}
        <div className="bn-stats">
          {[
            { label: "Total Banners", val: totalCount, icon: "ph-images", bg: "#e8f5ee", color: "#1a5c38" },
            { label: "Active", val: getActiveCount(), icon: "ph-check-circle", bg: "#eff6ff", color: "#2563eb" },
            { label: "Inactive", val: getInactiveCount(), icon: "ph-pause-circle", bg: "#fef2f2", color: "#dc2626" },
          ].map(s => (
            <div className="bn-stat" key={s.label}>
              <div className="bn-stat-icon" style={{ background: s.bg, color: s.color }}>
                <i className={`ph ${s.icon}`} />
              </div>
              <div>
                <div className="bn-stat-val">{s.val}</div>
                <div className="bn-stat-lbl">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bn-filters">
          <div className="filter-search">
            <i className="ph ph-magnifying-glass" />
            <input placeholder="Search banners…" value={search} onChange={e => setSearch(e.target.value.replace(/^\s+/, ''))} />
          </div>
          <select className="filter-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <button className="btn-add" onClick={openAdd}>
            <i className="ph ph-plus" /> Add Banner
          </button>
        </div>

        {/* Table */}
        <div className="bn-table-wrap">
          <div style={{ overflowX: "auto" }}>
            <table className="bn-table">
              <thead>
                <tr>
                  <th>Banner</th>
                  <th>CTA Label</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="skeleton-row">
                      <td><div className="skeleton" style={{ width: "70%" }} /></td>
                      <td><div className="skeleton" style={{ width: 100 }} /></td>
                      <td><div className="skeleton" style={{ width: 80 }} /></td>
                      <td><div className="skeleton" style={{ width: 60 }} /></td>
                    </tr>
                  ))
                ) : paginated.length === 0 ? (
                  <tr><td colSpan={4}>
                    <div className="bn-empty">
                      <i className="ph ph-images" />
                      <p>No banners found.</p>
                    </div>
                  </td></tr>
                ) : paginated.map((b) => (
                  <tr key={b.BannerKeyID}>
                    <td>
                      <div className="bn-title-cell">
                        <div className="bn-thumb">
                          {b.BannerImage
                            ? <img src={b.BannerImage} alt={b.BannerTitle} />
                            : <i className="ph ph-image" />}
                        </div>
                        <div className="bn-title-text">
                          <div className="t-main">{b.BannerTitle ?? "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: "0.8rem", color: "#555" }}>{b.CTALabel ?? b.CtaLabel ?? "—"}</td>
                    <td>
                      <div className={`toggle-wrap ${statusLoadingId === b.BannerKeyID ? "loading" : ""}`}>
                        <label className="toggle">
                          <input type="checkbox" checked={isActive(b)} onChange={() => toggleStatus(b)} />
                          <span className="toggle-slider" />
                        </label>
                        <span className={`toggle-lbl ${isActive(b) ? "active" : "inactive"}`}>
                          {isActive(b) ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="action-btns">
                        <button className="act-btn view" title="Preview" onClick={() => openPreview(b)}>
                          <i className="ph ph-eye" />
                        </button>
                        <button className="act-btn edit" title="Edit" onClick={() => openEdit(b)}>
                          <i className="ph ph-pencil-simple" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && filtered.length > 0 && (
            <div className="pagination-row">
              <div className="pagination-info">
                Showing <b>{(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)}</b> of <b>{filtered.length}</b> banners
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

        {/* Add / Edit Modal */}
        {isFormOpen && (
          <div className="modal-backdrop">
            <div className="modal-box" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>{editKeyID ? "Edit Banner" : "Add Banner"}</h3>
                <button className="modal-close" onClick={closeModal}><i className="ph ph-x" /></button>
              </div>
              <div className="modal-body">
                {/* Image upload */}
                <div className="form-group">
                  <label>Banner Image <span className="required">*</span></label>
                  <div className="img-upload-area">
                    <input type="file" accept="image/*" onChange={handleImageChange} />
                    {imagePreview ? (
                      <>
                        <img src={imagePreview} alt="preview" className="img-preview" />
                        <p style={{ fontSize: "0.72rem", color: "#aaa" }}>Click to change image</p>
                      </>
                    ) : (
                      <>
                        <i className="ph ph-cloud-arrow-up" />
                        <p>Click to upload banner image<br />
                          <span style={{ fontSize: "0.7rem", color: "#aaa" }}>PNG, JPG, WEBP — recommended 1200×400px</span>
                        </p>
                      </>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label>Banner Title <span className="required">*</span></label>
                  <input
                    className="form-control"
                    placeholder="e.g. India's Leading Bio Fertilizer"
                    value={form.bannerTitle}
                    onChange={e => setForm(f => ({ ...f, bannerTitle: e.target.value.replace(/^\s+/, '') }))}
                    autoFocus
                  />
                </div>

                <div className="form-group">
                  <label>CTA Label <span className="required">*</span></label>
                  <input
                    className="form-control"
                    placeholder="e.g. Explore Shop"
                    value={form.ctaLabel}
                    onChange={e => setForm(f => ({ ...f, ctaLabel: e.target.value.replace(/^\s+/, '') }))}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-cancel" onClick={closeModal} disabled={savingLoading}>Cancel</button>
                <button 
                  className="btn-save" 
                  onClick={handleSave} 
                  disabled={savingLoading || !isFormValid()}
                >
                  {savingLoading ? <><span className="spin" /> Saving…</> : (editKeyID ? "Save Changes" : "Add Banner")}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Preview Modal - No status displayed */}
        {modal === "preview" && previewBanner && (
          <div className="modal-backdrop" onClick={closeModal}>
            <div className="modal-box preview-modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Banner Preview</h3>
                <button className="modal-close" onClick={closeModal}><i className="ph ph-x" /></button>
              </div>
              <div className="modal-body">
                <div className="preview-banner">
                  {previewBanner.BannerImage && <img src={previewBanner.BannerImage} alt="" />}
                  <h2>{previewBanner.BannerTitle}</h2>
                  {previewBanner.CTALabel && <span className="preview-cta">{previewBanner.CTALabel} →</span>}
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-cancel" onClick={closeModal}>Close</button>
                <button className="btn-save" onClick={() => { closeModal(); openEdit(previewBanner); }}>
                  Edit Banner
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Container - Top Right */}
        {toast && (
          <div className="toast-container">
            <div className={`toast ${toast.type}`}>
              <i className={`ph ${toast.type === "success" ? "ph-check-circle" : "ph-warning-circle"}`} />
              {toast.msg}
            </div>
          </div>
        )}
      </div>
    </>
  );
}