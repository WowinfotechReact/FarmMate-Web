"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { Helmet } from "react-helmet-async";
import {
  BlogListApi,
  AddBlogApi,
  GetBlogModelApi,
  ChangeBlogStatusApi,
} from "@/services/Blog/blogService";

// Simple Rich Text Editor (no external dependency, no license required)
const TOOLBAR_ACTIONS = [
  { cmd: "bold",          icon: "ph-text-b",            title: "Bold" },
  { cmd: "italic",        icon: "ph-text-italic",       title: "Italic" },
  { cmd: "underline",     icon: "ph-text-underline",    title: "Underline" },
  { cmd: "strikeThrough", icon: "ph-text-strikethrough",title: "Strike" },
  { cmd: "|" },
  { cmd: "insertUnorderedList", icon: "ph-list-bullets", title: "Bullet List" },
  { cmd: "insertOrderedList",   icon: "ph-list-numbers", title: "Numbered List" },
  { cmd: "|" },
  { cmd: "justifyLeft",   icon: "ph-text-align-left",   title: "Align Left" },
  { cmd: "justifyCenter", icon: "ph-text-align-center", title: "Align Center" },
  { cmd: "justifyRight",  icon: "ph-text-align-right",  title: "Align Right" },
  { cmd: "|" },
  { cmd: "createLink",    icon: "ph-link",              title: "Insert Link" },
];

const RichTextEditor = ({ value, onChange, hasError, editorKey }) => {
  const editorRef = useRef(null);

  // Sync external value → editor on mount or key change only (avoid cursor jump)
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value ?? "";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editorKey]);

  const exec = (cmd) => {
    if (cmd === "createLink") {
      const url = window.prompt("Enter URL:", "https://");
      if (url) document.execCommand("createLink", false, url);
    } else {
      document.execCommand(cmd, false, null);
    }
    editorRef.current?.focus();
    onChange(editorRef.current?.innerHTML ?? "");
  };

  return (
    <div style={{ border: hasError ? "1.5px solid #dc2626" : "1.5px solid #dde5d9", borderRadius: 8, overflow: "hidden" }}>
      {/* Toolbar */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 2, padding: "6px 8px", background: "#f9fbf9", borderBottom: "1px solid #e8f0e8" }}>
        {TOOLBAR_ACTIONS.map((btn, i) =>
          btn.cmd === "|" ? (
            <span key={i} style={{ width: 1, background: "#dde5d9", margin: "2px 4px", alignSelf: "stretch" }} />
          ) : (
            <button
              key={btn.cmd}
              type="button"
              title={btn.title}
              onMouseDown={e => { e.preventDefault(); exec(btn.cmd); }}
              style={{ width: 30, height: 28, border: "none", background: "transparent", borderRadius: 4, cursor: "pointer", fontSize: "0.95rem", color: "#333", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <i className={`ph ${btn.icon}`} />
            </button>
          )
        )}
      </div>
      {/* Editable area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={() => onChange(editorRef.current?.innerHTML ?? "")}
        style={{ minHeight: 180, padding: "12px 14px", outline: "none", fontSize: "0.9rem", lineHeight: 1.6, color: "#222" }}
      />
    </div>
  );
};

const EMPTY = { blogTitle: "", blogDescription: "", blogImage: null };
const PAGE_SIZE = 5;

export default function BlogsPage() {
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
  const [imagePreview, setImagePreview] = useState(null);
  const editorRef = useRef(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchList = useCallback(async (keyword = "") => {
    setLoading(true);
    const { data, error } = await BlogListApi({ pageNo: 0, pageSize: 1000, searchKeyword: keyword });
    if (data) {
      const list = Array.isArray(data.responseData?.data) ? data.responseData.data
        : Array.isArray(data.data) ? data.data
        : Array.isArray(data) ? data : [];
      setRows(list);
      setTotalCount(data.totalCount ?? list.length ?? 0);
    } else {
      showToast(error || "Failed to load blogs.", "error");
      setRows([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchList(""); }, [fetchList]);

  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchList(search); }, 400);
    return () => clearTimeout(t);
  }, [search, fetchList]);

  const openAdd = () => {
    setForm(EMPTY); 
    setErrors({}); 
    setEditKeyID(null);
    setImagePreview(null); 
    setModal("form");
  };

  const openEdit = async (row) => {
    const keyID = row.BlogKeyID;
    const { data, error } = await GetBlogModelApi(keyID);
    if (data) {
      const d = data.responseData ?? data;
      const description = d.BlogDescription ?? d.blogDescription ?? row.BlogDescription ?? "";
      setForm({
        blogTitle: d.BlogTitle ?? d.blogTitle ?? row.BlogTitle ?? "",
        blogDescription: description,
        blogImage: null,
      });
      setImagePreview(d.BlogImage ?? d.blogImage ?? row.BlogImage ?? null);
      setEditKeyID(keyID);
      setErrors({});
      setModal("form");
    } else {
      showToast(error || "Failed to load blog details.", "error");
    }
  };

  const closeModal = () => { 
    setModal(null); 
    setEditKeyID(null); 
    setImagePreview(null);
  };

  const isDescriptionEmpty = (html) => !html || !html.replace(/<[^>]*>/g, "").trim();

  const validate = () => {
    const e = {};
    if (!form.blogTitle.trim()) e.blogTitle = "Blog title is required.";
    if (isDescriptionEmpty(form.blogDescription)) e.blogDescription = "Blog description is required.";
    if (!form.blogImage && !imagePreview) e.blogImage = "Blog image is required.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const isFormValid = () =>
    form.blogTitle.trim() !== "" &&
    !isDescriptionEmpty(form.blogDescription) &&
    (form.blogImage !== null || imagePreview !== null);

  const handleSave = async () => {
    if (!validate()) return;
    setSavingLoading(true);
    const { data, error } = await AddBlogApi({
      blogKeyID: editKeyID ?? null,
      blogTitle: form.blogTitle.trim(),
      blogDescription: form.blogDescription.trim(),
      blogImage: form.blogImage,
    });
    if (data) {
      const message = editKeyID 
        ? "Blog updated successfully!" 
        : "Blog added successfully!";
      showToast(message, "success");
      closeModal();
      if (!editKeyID) setPage(1);
      fetchList(search);
    } else {
      showToast(error || "Failed to save blog.", "error");
    }
    setSavingLoading(false);
  };

  const toggleStatus = async (row) => {
    const keyID = row.BlogKeyID;
    setStatusLoadingId(keyID);
    const { data, error } = await ChangeBlogStatusApi(keyID);
    if (data) {
      setRows(prev => prev.map(r => r.BlogKeyID === keyID ? { ...r, Status: r.Status === 1 ? 0 : 1 } : r));
      showToast("Status updated successfully.", "success");
    } else {
      showToast(error || "Failed to change status.", "error");
    }
    setStatusLoadingId(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImagePreview(URL.createObjectURL(file));
    setForm(f => ({ ...f, blogImage: file }));
  };

  const handleEditorChange = (html) => {
    setForm(f => ({ ...f, blogDescription: html }));
    if (errors.blogDescription) {
      setErrors(e => ({ ...e, blogDescription: "" }));
    }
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

  return (
    <>
      <Helmet>
        <title>Blogs | Agri Search Admin</title>
      </Helmet>
      <style>{`
        .bl-page { font-family:'Inter','Segoe UI',sans-serif; }
        .progress-wrap { display:none !important; }

        .bl-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-bottom:20px; }
        .bl-stat { background:#fff; border:1px solid #e4ede8; border-radius:10px; padding:16px 18px; display:flex; align-items:center; gap:12px; }
        .bl-stat-icon { width:38px; height:38px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:1.1rem; flex-shrink:0; }
        .bl-stat-val { font-size:1.4rem; font-weight:700; color:#1a2e20; line-height:1; }
        .bl-stat-lbl { font-size:0.73rem; color:#6b7c6b; margin-top:2px; }

        .bl-filters { display:flex; gap:10px; margin-bottom:18px; flex-wrap:wrap; }
        .filter-search { display:flex; align-items:center; gap:8px; background:#fff; border:1.5px solid #dde5d9; border-radius:8px; padding:8px 12px; flex:1; min-width:180px; }
        .filter-search input { border:none; outline:none; font-size:0.85rem; color:#333; background:none; width:100%; }
        .filter-search input::placeholder { color:#aaa; }
        .filter-search i { color:#888; font-size:0.9rem; flex-shrink:0; }
        .filter-select { border:1.5px solid #dde5d9; border-radius:8px; padding:8px 14px; font-size:0.85rem; color:#333; background:#fff; outline:none; cursor:pointer; }
        .btn-add { display:flex; align-items:center; gap:7px; background:#1a5c38; color:#fff; border:none; border-radius:8px; padding:10px 18px; font-size:0.85rem; font-weight:600; cursor:pointer; transition:background 0.15s; white-space:nowrap; }
        .btn-add:hover { background:#14472b; }

        .bl-table-wrap { background:#fff; border-radius:12px; border:1px solid #e4ede8; overflow:hidden; }
        .bl-table { width:100%; border-collapse:collapse; font-size:0.83rem; }
        .bl-table th { text-align:left; padding:11px 16px; font-size:0.71rem; font-weight:700; color:#6b7c6b; text-transform:uppercase; letter-spacing:0.5px; background:#f9fbf9; border-bottom:1px solid #e4ede8; }
        .bl-table td { padding:13px 16px; color:#333; border-bottom:1px solid #f0f4f0; vertical-align:middle; }
        .bl-table tr:last-child td { border-bottom:none; }
        .bl-table tr:hover td { background:#fafcfa; }
        .bl-table th:nth-child(1), .bl-table td:nth-child(1) { width:52px; }

        .sr-no { width:28px; height:28px; background:#f0f9f4; border-radius:7px; display:flex; align-items:center; justify-content:center; font-size:0.75rem; font-weight:700; color:#1a5c38; }

        .blog-thumb { width:56px; height:36px; border-radius:6px; background:#e8f5ee; border:1px solid #dde5d9; display:flex; align-items:center; justify-content:center; color:#1a5c38; font-size:0.9rem; overflow:hidden; flex-shrink:0; }
        .blog-thumb img { width:100%; height:100%; object-fit:cover; }
        .blog-title-cell { display:flex; align-items:center; gap:10px; }
        .blog-title-text .t-main { font-weight:600; color:#1a2e20; font-size:0.85rem; }
        .blog-title-text .t-desc { font-size:0.75rem; color:#888; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:280px; }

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

        .bl-empty { text-align:center; padding:56px 20px; color:#aaa; }
        .bl-empty i { font-size:2.5rem; display:block; margin-bottom:10px; }
        .bl-empty p { font-size:0.85rem; }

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
        .modal-box { background:#fff; border-radius:14px; width:100%; max-width:620px; max-height:90vh; overflow-y:auto; box-shadow:0 24px 64px rgba(0,0,0,0.2); animation:modalIn 0.18s ease; }
        @keyframes modalIn { from{opacity:0;transform:translateY(14px) scale(0.98)} to{opacity:1;transform:translateY(0) scale(1)} }
        .modal-header { padding:18px 22px 14px; border-bottom:1px solid #e4ede8; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; background:#fff; z-index:1; }
        .modal-header h3 { font-size:1rem; font-weight:700; color:#1a2e20; margin:0; }
        .modal-close { width:30px; height:30px; border:none; background:#f3f7f3; border-radius:7px; cursor:pointer; font-size:1rem; display:flex; align-items:center; justify-content:center; color:#555; }
        .modal-close:hover { background:#e4ede8; }
        .modal-body { padding:20px 22px; }
        .modal-footer { padding:14px 22px; border-top:1px solid #e4ede8; display:flex; justify-content:flex-end; gap:10px; position:sticky; bottom:0; background:#fff; }

        .form-group { margin-bottom:15px; }
        .form-group label { display:block; font-size:0.78rem; font-weight:600; color:#333; margin-bottom:5px; }
        .form-group label span { color:#e53e3e; }
        .form-control { width:100%; border:1.5px solid #dde5d9; border-radius:8px; padding:9px 12px; font-size:0.85rem; color:#333; outline:none; transition:border-color 0.2s,box-shadow 0.2s; font-family:inherit; }
        .form-control:focus { border-color:#1a5c38; box-shadow:0 0 0 3px rgba(26,92,56,0.1); }
        .form-control.error { border-color:#dc2626; }
        .error-msg { font-size:0.73rem; color:#dc2626; margin-top:4px; }

        .ck-editor-wrapper { border:1.5px solid #dde5d9; border-radius:8px; overflow:hidden; transition:border-color 0.2s,box-shadow 0.2s; }
        .ck-editor-wrapper.error { border-color:#dc2626; }
        .ck-editor-wrapper:focus-within { border-color:#1a5c38; box-shadow:0 0 0 3px rgba(26,92,56,0.1); }
        .ck-editor-wrapper .cke { border: none !important; }
        .ck-editor-wrapper .cke_inner { border: none !important; }
        .ck-editor-wrapper .cke_top { border-top-left-radius: 6px; border-top-right-radius: 6px; background: #f9fbf9; border-bottom: 1px solid #e4ede8; }
        .ck-editor-wrapper .cke_contents { min-height: 150px; max-height: 300px; }
        .ck-editor-wrapper .cke_bottom { display: none; }

        .img-upload-area { border:2px dashed #c3e6d0; border-radius:10px; padding:20px; text-align:center; cursor:pointer; transition:border-color 0.2s,background 0.2s; position:relative; overflow:hidden; }
        .img-upload-area:hover { border-color:#1a5c38; background:#f0f9f4; }
        .img-upload-area.error { border-color:#dc2626; }
        .img-upload-area input { position:absolute; inset:0; opacity:0; cursor:pointer; }
        .img-upload-area i { font-size:1.6rem; color:#1a5c38; display:block; margin-bottom:6px; }
        .img-upload-area p { font-size:0.78rem; color:#6b7c6b; margin:0; }
        .img-preview { width:100%; height:120px; object-fit:cover; border-radius:8px; margin-bottom:8px; }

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
          .bl-stats { grid-template-columns:1fr 1fr; }
          .modal-box { max-width:100%; margin:10px; }
        }
      `}</style>

      <div className="bl-page">
        {/* Stats */}
        <div className="bl-stats">
          {[
            { label: "Total Blogs", val: totalCount, icon: "ph-newspaper", bg: "#e8f5ee", color: "#1a5c38" },
            { label: "Active", val: getActiveCount(), icon: "ph-check-circle", bg: "#eff6ff", color: "#2563eb" },
            { label: "Inactive", val: getInactiveCount(), icon: "ph-pause-circle", bg: "#fef2f2", color: "#dc2626" },
          ].map(s => (
            <div className="bl-stat" key={s.label}>
              <div className="bl-stat-icon" style={{ background: s.bg, color: s.color }}>
                <i className={`ph ${s.icon}`} />
              </div>
              <div>
                <div className="bl-stat-val">{s.val}</div>
                <div className="bl-stat-lbl">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bl-filters">
          <div className="filter-search">
            <i className="ph ph-magnifying-glass" />
            <input placeholder="Search blogs…" value={search} onChange={e => setSearch(e.target.value.replace(/^\s+/, ''))} />
          </div>
          <select className="filter-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <button className="btn-add" onClick={openAdd}>
            <i className="ph ph-plus" /> Add Blog
          </button>
        </div>

        {/* Table */}
        <div className="bl-table-wrap">
          <div style={{ overflowX: "auto" }}>
            <table className="bl-table">
              <thead>
                <tr>
                  <th>Sr No</th>
                  <th>Blogs</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="skeleton-row">
                      <td><div className="skeleton" style={{ width: 28, height: 28, borderRadius: 7 }} /></td>
                      <td><div className="skeleton" style={{ width: "70%" }} /></td>
                      <td><div className="skeleton" style={{ width: 80 }} /></td>
                      <td><div className="skeleton" style={{ width: 60 }} /></td>
                    </tr>
                  ))
                ) : paginated.length === 0 ? (
                  <tr><td colSpan={4}>
                    <div className="bl-empty">
                      <i className="ph ph-newspaper" />
                      <p>No blogs found. Add your first blog to get started.</p>
                    </div>
                  </td></tr>
                ) : paginated.map((row, i) => (
                  <tr key={row.BlogKeyID}>
                    <td><div className="sr-no">{(safePage - 1) * PAGE_SIZE + i + 1}</div></td>
                    <td>
                      <div className="blog-title-cell">
                        <div className="blog-thumb">
                          {row.BlogImage
                            ? <img src={row.BlogImage} alt={row.BlogTitle} />
                            : <i className="ph ph-image" />}
                        </div>
                        <div className="blog-title-text">
                          <div className="t-main">{row.BlogTitle ?? "—"}</div>
                          <div className="t-desc" dangerouslySetInnerHTML={{ __html: row.BlogDescription ?? "" }} />
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className={`toggle-wrap ${statusLoadingId === row.BlogKeyID ? "loading" : ""}`}>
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
                Showing <b>{(safePage - 1) * PAGE_SIZE + 1}</b> - <b>{Math.min(safePage * PAGE_SIZE, filtered.length)}</b> of <b>{filtered.length}</b> blogs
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
                <h3>{editKeyID ? "Edit Blog" : "Add Blog"}</h3>
                <button className="modal-close" onClick={closeModal}><i className="ph ph-x" /></button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label>Blog Image <span>*</span></label>
                  <div className={`img-upload-area${errors.blogImage ? " error" : ""}`}>
                    <input type="file" accept="image/*" onChange={handleImageChange} />
                    {imagePreview ? (
                      <>
                        <img src={imagePreview} alt="preview" className="img-preview" />
                        <p style={{ fontSize: "0.72rem", color: "#aaa" }}>Click to change image</p>
                      </>
                    ) : (
                      <>
                        <i className="ph ph-cloud-arrow-up" />
                        <p>Click to upload blog image<br />
                          <span style={{ fontSize: "0.7rem", color: "#aaa" }}>PNG, JPG, WEBP recommended</span>
                        </p>
                      </>
                    )}
                  </div>
                  {errors.blogImage && <div className="error-msg">{errors.blogImage}</div>}
                </div>
                <div className="form-group">
                  <label>Blog Title <span>*</span></label>
                  <input
                    className={`form-control${errors.blogTitle ? " error" : ""}`}
                    placeholder="e.g. Benefits of Modern Farming"
                    value={form.blogTitle}
                    onChange={e => { setForm(f => ({ ...f, blogTitle: e.target.value.replace(/^\s+/, '') })); setErrors({}); }}
                    autoFocus
                  />
                  {errors.blogTitle && <div className="error-msg">{errors.blogTitle}</div>}
                </div>
                <div className="form-group">
                  <label>Blog Description <span>*</span></label>
                  <div className={`ck-editor-wrapper${errors.blogDescription ? " error" : ""}`}>
                    <RichTextEditor
                      editorKey={editKeyID ?? "new-blog"}
                      value={form.blogDescription}
                      onChange={handleEditorChange}
                      hasError={!!errors.blogDescription}
                    />
                  </div>
                  {errors.blogDescription && <div className="error-msg">{errors.blogDescription}</div>}
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-cancel" onClick={closeModal} disabled={savingLoading}>Cancel</button>
                <button className="btn-save" onClick={handleSave} disabled={savingLoading || !isFormValid()}>
                  {savingLoading ? <><span className="spin" /> Saving…</> : (editKeyID ? "Save Changes" : "Add Blog")}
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