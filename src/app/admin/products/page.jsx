"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { Helmet } from "react-helmet-async";
import { useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  ProductListApi,
  AddProductApi,
  GetProductModelApi,
  ChangeProductStatusApi,
} from "@/services/Product/productService";
import { CategoryListApi } from "@/services/Category/categoryService";
import { CropListApi } from "@/services/Crop/cropService";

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

const PAGE_SIZE = 5;
const EMPTY = { productName: "", categoryKeyID: "", cropKeyID: "", description: "", isSeasonal: 0, isTrending: 0, isBestSeller: 0 };

export default function ProductsPage() {
  const router = useRouter();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editKeyID, setEditKeyID] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterCategory, setFilterCategory] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [categories, setCategories] = useState([]);
  const [crops, setCrops] = useState([]);
  const [errors, setErrors] = useState({});
  const [savingLoading, setSavingLoading] = useState(false);
  const [statusLoadingId, setStatusLoadingId] = useState(null);

  const showToast = (msg, type = "success") => {
    if (type === "success") toast.success(msg);
    else toast.error(msg);
  };

  const fetchList = useCallback(async (keyword = "") => {
    setLoading(true);
    const { data, error } = await ProductListApi({ pageNo: 0, pageSize: 1000, searchKeyword: keyword });
    if (data) {
      const list = Array.isArray(data.responseData?.data) ? data.responseData.data
        : Array.isArray(data.data) ? data.data
        : Array.isArray(data) ? data : [];
      setRows(list);
      setTotalCount(data.totalCount ?? list.length ?? 0);
    } else { showToast(error || "Failed to load products.", "error"); setRows([]); }
    setLoading(false);
  }, []);

  // Load categories and crops for dropdowns
  useEffect(() => {
    fetchList("");
    const loadDropdowns = async () => {
      const [catRes, cropRes] = await Promise.all([
        CategoryListApi({ pageNo: 0, pageSize: 1000 }),
        CropListApi({ pageNo: 0, pageSize: 1000 }),
      ]);
      if (catRes.data) {
        const list = Array.isArray(catRes.data.responseData?.data) ? catRes.data.responseData.data
          : Array.isArray(catRes.data.data) ? catRes.data.data : [];
        setCategories(list.filter(c => c.Status === 1));
      }
      if (cropRes.data) {
        const list = Array.isArray(cropRes.data.responseData?.data) ? cropRes.data.responseData.data
          : Array.isArray(cropRes.data.data) ? cropRes.data.data : [];
        setCrops(list.filter(c => c.Status === 1));
      }
    };
    loadDropdowns();
  }, [fetchList]);

  useEffect(() => { const t = setTimeout(() => { setPage(1); fetchList(search); }, 400); return () => clearTimeout(t); }, [search, fetchList]);

  const openAdd = () => { setForm(EMPTY); setErrors({}); setEditKeyID(null); setModal("form"); };
  const openEdit = async (row) => {
    const keyID = row.ProductKeyID;
    const { data, error } = await GetProductModelApi(keyID);
    if (data) {
      const d = data.responseData ?? data;
      setForm({
        productName: d.ProductName ?? d.productName ?? row.ProductName ?? "",
        categoryKeyID: d.CategoryKeyID ?? d.categoryKeyID ?? row.CategoryKeyID ?? "",
        cropKeyID: d.CropKeyID ?? d.cropKeyID ?? row.CropKeyID ?? "",
        description: d.Description ?? d.description ?? row.Description ?? "",
        isSeasonal: d.IsSeasonal ?? d.isSeasonal ?? row.IsSeasonal ?? 0,
        isTrending: d.IsTrending ?? d.isTrending ?? row.IsTrending ?? 0,
        isBestSeller: d.IsBestSeller ?? d.isBestSeller ?? row.IsBestSeller ?? 0,
      });
      setEditKeyID(keyID); setErrors({}); setModal("form");
    } else { showToast(error || "Failed to load product details.", "error"); }
  };

  const closeModal = () => { setModal(null); setEditKeyID(null); };

  const isDescriptionEmpty = (html) => !html || !html.replace(/<[^>]*>/g, "").trim();

  const handleEditorChange = (html) => {
    setForm(f => ({ ...f, description: html }));
    if (errors.description) setErrors(e => ({ ...e, description: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.productName.trim()) e.productName = "Product name is required.";
    else if (form.productName.trim().length < 2) e.productName = "Product name must be at least 2 characters.";
    else if (form.productName.trim().length > 100) e.productName = "Product name must not exceed 100 characters.";
    if (!form.categoryKeyID) e.categoryKeyID = "Category is required.";
    if (!form.cropKeyID) e.cropKeyID = "Crop is required.";
    if (isDescriptionEmpty(form.description)) e.description = "Description is required.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const isFormValid =
    form.productName.trim().length > 0 &&
    form.productName.trim().length <= 100 &&
    !!form.categoryKeyID &&
    !!form.cropKeyID &&
    !isDescriptionEmpty(form.description);

  const handleSave = async () => {
    if (!validate()) return;

    const trimmed = form.productName.trim().toLowerCase();

    // ── Duplicate check ──
    const isDuplicate = rows.some(r => {
      const name = (r.ProductName ?? r.productName ?? "").toLowerCase();
      const keyID = r.ProductKeyID ?? r.productKeyID;
      return name === trimmed && keyID !== editKeyID;
    });
    if (isDuplicate) {
      setErrors(e => ({ ...e, productName: `"${form.productName.trim()}" already exists. Please use a different name.` }));
      return;
    }

    setSavingLoading(true);
    const { data, error } = await AddProductApi({
      productKeyID: editKeyID ?? "",
      productName: form.productName.trim(),
      categoryKeyID: form.categoryKeyID,
      cropKeyID: form.cropKeyID,
      description: form.description.trim(),
      isSeasonal: form.isSeasonal,
      isTrending: form.isTrending,
      isBestSeller: form.isBestSeller,
    });
    if (data && (data.statusCode === 200 || data.statusCode === 201)) {
      const msg = data.message ?? data.Message
        ?? (editKeyID ? "Product updated successfully." : "Product added successfully.");
      showToast(msg);
      closeModal(); if (!editKeyID) setPage(1); fetchList(search);
    } else {
      showToast(data?.errorMessage ?? data?.message ?? error ?? "Failed to save product.", "error");
    }
    setSavingLoading(false);
  };

  const toggleStatus = async (row) => {
    const keyID = row.ProductKeyID;
    setStatusLoadingId(keyID);
    const { data, error } = await ChangeProductStatusApi(keyID);
    if (data) {
      setRows(prev => prev.map(r => r.ProductKeyID === keyID ? { ...r, Status: r.Status === 1 ? 0 : 1 } : r));
      showToast("Status updated.");
    } else { showToast(error || "Failed.", "error"); }
    setStatusLoadingId(null);
  };

  const filtered = (Array.isArray(rows) ? rows : []).filter(r => {
    const matchStatus = filterStatus === "All" || (filterStatus === "Active" ? r.Status === 1 : r.Status === 0);
    const matchCat = !filterCategory || r.CategoryKeyID === filterCategory;
    return matchStatus && matchCat;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <>
      <Helmet>
        <title>Products | Agri Search Admin</title>
      </Helmet>
      <style>{`
        .pr-page { font-family:'Inter','Segoe UI',sans-serif; }
        .progress-wrap { display:none !important; }
        .pr-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-bottom:20px; }
        .pr-stat { background:#fff; border:1px solid #e4ede8; border-radius:10px; padding:16px 18px; display:flex; align-items:center; gap:12px; }
        .pr-stat-icon { width:38px; height:38px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:1.1rem; flex-shrink:0; }
        .pr-stat-val { font-size:1.4rem; font-weight:700; color:#1a2e20; line-height:1; }
        .pr-stat-lbl { font-size:0.73rem; color:#6b7c6b; margin-top:2px; }
        .pr-filters { display:flex; gap:10px; margin-bottom:18px; flex-wrap:wrap; }
        .filter-search { display:flex; align-items:center; gap:8px; background:#fff; border:1.5px solid #dde5d9; border-radius:8px; padding:8px 12px; flex:1; min-width:180px; }
        .filter-search input { border:none; outline:none; font-size:0.85rem; color:#333; background:none; width:100%; }
        .filter-search i { color:#888; font-size:0.9rem; }
        .filter-select { border:1.5px solid #dde5d9; border-radius:8px; padding:8px 14px; font-size:0.85rem; color:#333; background:#fff; outline:none; cursor:pointer; }
        .btn-add { display:flex; align-items:center; gap:7px; background:#1a5c38; color:#fff; border:none; border-radius:8px; padding:10px 18px; font-size:0.85rem; font-weight:600; cursor:pointer; white-space:nowrap; }
        .btn-add:hover { background:#14472b; }
        .pr-table-wrap { background:#fff; border-radius:12px; border:1px solid #e4ede8; overflow:hidden; }
        .pr-table { width:100%; border-collapse:collapse; font-size:0.83rem; }
        .pr-table th { text-align:left; padding:11px 16px; font-size:0.71rem; font-weight:700; color:#6b7c6b; text-transform:uppercase; letter-spacing:0.5px; background:#f9fbf9; border-bottom:1px solid #e4ede8; white-space:nowrap; }
        .pr-table td { padding:12px 16px; color:#333; border-bottom:1px solid #f0f4f0; vertical-align:middle; }
        .pr-table tr:last-child td { border-bottom:none; }
        .pr-table tr:hover td { background:#fafcfa; }
        .sr-no { width:28px; height:28px; background:#f0f9f4; border-radius:7px; display:flex; align-items:center; justify-content:center; font-size:0.75rem; font-weight:700; color:#1a5c38; }
        .cat-badge { display:inline-block; padding:3px 9px; border-radius:20px; font-size:0.72rem; font-weight:600; background:#f0f9f4; color:#1a5c38; border:1px solid #c3e6d0; }
        .crop-badge { display:inline-block; padding:3px 9px; border-radius:20px; font-size:0.72rem; font-weight:600; background:#fef9c3; color:#854d0e; }
        .desc-text { font-size:0.78rem; color:#666; max-width:200px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .toggle-wrap { display:flex; align-items:center; gap:8px; }
        .toggle { position:relative; width:38px; height:20px; display:inline-block; cursor:pointer; }
        .toggle input { opacity:0; width:0; height:0; }
        .toggle-slider { position:absolute; inset:0; background:#ddd; border-radius:20px; transition:background 0.2s; }
        .toggle-slider::before { content:""; position:absolute; width:14px; height:14px; left:3px; top:3px; background:#fff; border-radius:50%; transition:transform 0.2s; }
        .toggle input:checked + .toggle-slider { background:#1a5c38; }
        .toggle input:checked + .toggle-slider::before { transform:translateX(18px); }
        .toggle-lbl { font-size:0.75rem; font-weight:600; white-space:nowrap; }
        .toggle-lbl.active { color:#1a5c38; }
        .toggle-lbl.inactive { color:#aaa; }
        .toggle-wrap.loading { opacity:0.5; pointer-events:none; }
        .action-btns { display:flex; gap:6px; }
        .act-btn { width:30px; height:30px; border-radius:7px; border:1.5px solid #e4ede8; background:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:0.9rem; transition:all 0.15s; }
        .act-btn.edit { color:#1a5c38; }
        .act-btn.img { color:#7c3aed; }
        .act-btn.unit { color:#d97706; }
        .act-btn:hover { border-color:currentColor; background:#f9f9f9; }
        .skeleton { background:linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%); background-size:200% 100%; animation:shimmer 1.2s infinite; border-radius:6px; height:16px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        .pr-empty { text-align:center; padding:56px 20px; color:#aaa; }
        .pr-empty i { font-size:2.5rem; display:block; margin-bottom:10px; }
        .pagination-row { display:flex; align-items:center; justify-content:space-between; padding:14px 16px; border-top:1px solid #f0f4f0; flex-wrap:wrap; gap:10px; }
        .pagination-info { font-size:0.78rem; color:#6b7c6b; }
        .pagination-info b { color:#1a2e20; }
        .pagination-btns { display:flex; align-items:center; gap:4px; }
        .pg-btn { min-width:32px; height:32px; border-radius:7px; border:1.5px solid #e4ede8; background:#fff; font-size:0.82rem; font-weight:600; color:#555; cursor:pointer; display:flex; align-items:center; justify-content:center; padding:0 8px; transition:all 0.15s; }
        .pg-btn:hover:not(:disabled) { border-color:#1a5c38; color:#1a5c38; background:#f0f9f4; }
        .pg-btn.active { background:#1a5c38; border-color:#1a5c38; color:#fff; }
        .pg-btn:disabled { opacity:0.35; cursor:not-allowed; }
        .pg-dots { font-size:0.82rem; color:#aaa; padding:0 4px; }
        /* Modal */
        .modal-backdrop { position:fixed; inset:0; background:rgba(0,0,0,0.45); z-index:1000; display:flex; align-items:center; justify-content:center; padding:20px; }
        .modal-box { background:#fff; border-radius:14px; width:100%; max-width:520px; max-height:90vh; overflow-y:auto; box-shadow:0 24px 64px rgba(0,0,0,0.2); animation:modalIn 0.18s ease; }
        @keyframes modalIn { from{opacity:0;transform:translateY(14px) scale(0.98)} to{opacity:1;transform:translateY(0) scale(1)} }
        .modal-header { padding:18px 22px 14px; border-bottom:1px solid #e4ede8; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; background:#fff; z-index:1; }
        .modal-header h3 { font-size:1rem; font-weight:700; color:#1a2e20; margin:0; }
        .modal-close { width:30px; height:30px; border:none; background:#f3f7f3; border-radius:7px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:#555; }
        .modal-body { padding:20px 22px; }
        .modal-footer { padding:14px 22px; border-top:1px solid #e4ede8; display:flex; justify-content:flex-end; gap:10px; position:sticky; bottom:0; background:#fff; }
        .form-row { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
        .form-group { margin-bottom:15px; }
        .form-group label { display:block; font-size:0.78rem; font-weight:600; color:#333; margin-bottom:5px; }
        .form-group label .req-star { color:#e53e3e; }
        .form-group label .char-count { color:#9aa89a; font-weight:500; }
        .form-control { width:100%; border:1.5px solid #dde5d9; border-radius:8px; padding:9px 12px; font-size:0.85rem; color:#333; outline:none; transition:border-color 0.2s,box-shadow 0.2s; font-family:inherit; }
        .form-control:focus { border-color:#1a5c38; box-shadow:0 0 0 3px rgba(26,92,56,0.1); }
        .form-control.error { border-color:#dc2626; }
        .error-msg { font-size:0.73rem; color:#dc2626; margin-top:4px; }
        .ck-editor-wrapper { border:1.5px solid #dde5d9; border-radius:8px; overflow:hidden; transition:border-color 0.2s,box-shadow 0.2s; }
        .ck-editor-wrapper.error { border-color:#dc2626; }
        .ck-editor-wrapper:focus-within { border-color:#1a5c38; box-shadow:0 0 0 3px rgba(26,92,56,0.1); }
        .btn-cancel { padding:9px 18px; border:1.5px solid #dde5d9; border-radius:8px; background:#fff; font-size:0.85rem; font-weight:600; color:#555; cursor:pointer; }
        .btn-save { padding:9px 20px; border:none; border-radius:8px; background:#1a5c38; color:#fff; font-size:0.85rem; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:7px; }
        .btn-save:hover { background:#14472b; }
        .btn-save:disabled { opacity:0.7; cursor:not-allowed; }
        .spin { width:14px; height:14px; border:2px solid rgba(255,255,255,0.4); border-top-color:#fff; border-radius:50%; animation:sp 0.7s linear infinite; }
        @keyframes sp { to{transform:rotate(360deg)} }
        .toast { position:fixed; bottom:28px; right:28px; padding:12px 18px; border-radius:10px; font-size:0.83rem; font-weight:600; color:#fff; z-index:9999; display:flex; align-items:center; gap:8px; box-shadow:0 8px 24px rgba(0,0,0,0.15); animation:toastIn 0.2s ease; }
        @keyframes toastIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        /* Action tooltip */
        .act-btn[data-tooltip]:hover::after { content:attr(data-tooltip); position:absolute; bottom:calc(100% + 4px); left:50%; transform:translateX(-50%); background:#333; color:#fff; font-size:0.7rem; padding:3px 8px; border-radius:5px; white-space:nowrap; pointer-events:none; z-index:10; }
        .act-btn { position:relative; }
        @media(max-width:640px) { .pr-stats{grid-template-columns:1fr 1fr;} .form-row{grid-template-columns:1fr;} }
      `}</style>

      <div className="pr-page">
        {/* Stats */}
        <div className="pr-stats">
          {[
            { label: "Total Products", val: totalCount, icon: "ph-plant", bg: "#e8f5ee", color: "#1a5c38" },
            { label: "Active", val: rows.filter(r => r.Status === 1).length, icon: "ph-check-circle", bg: "#eff6ff", color: "#2563eb" },
            { label: "Inactive", val: rows.filter(r => r.Status === 0).length, icon: "ph-pause-circle", bg: "#fef2f2", color: "#dc2626" },
          ].map(s => (
            <div className="pr-stat" key={s.label}>
              <div className="pr-stat-icon" style={{ background: s.bg, color: s.color }}><i className={`ph ${s.icon}`} /></div>
              <div><div className="pr-stat-val">{s.val}</div><div className="pr-stat-lbl">{s.label}</div></div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="pr-filters">
          <div className="filter-search">
            <i className="ph ph-magnifying-glass" />
            <input placeholder="Search products…" value={search} onChange={e => { setSearch(e.target.value.replace(/^\s+/, '')); setPage(1); }} />
          </div>
          <select className="filter-select" value={filterCategory} onChange={e => { setFilterCategory(e.target.value); setPage(1); }}>
            <option value="">All Categories</option>
            {categories.map((c, i) => (
              <option key={c.CategoryKeyID ?? i} value={c.CategoryKeyID}>{c.Category ?? c.CategoryName}</option>
            ))}
          </select>
          <select className="filter-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <button className="btn-add" onClick={openAdd}><i className="ph ph-plus" /> Add Product</button>
        </div>

        {/* Table */}
        <div className="pr-table-wrap">
          <div style={{ overflowX: "auto" }}>
            <table className="pr-table">
              <thead>
                <tr>
                  <th>Sr No</th>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Crop</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {[28, "60%", 90, 90, "70%", 80, 90].map((w, j) => (
                      <td key={j}><div className="skeleton" style={{ width: w, height: typeof w === "number" && w < 50 ? 28 : 16, borderRadius: typeof w === "number" && w < 50 ? 7 : 6 }} /></td>
                    ))}
                  </tr>
                )) : paginated.length === 0 ? (
                  <tr><td colSpan={7}><div className="pr-empty"><i className="ph ph-plant" /><p>No products found.</p></div></td></tr>
                ) : paginated.map((row, i) => (
                  <tr key={row.ProductKeyID ?? i}>
                    <td><div className="sr-no">{(safePage - 1) * PAGE_SIZE + i + 1}</div></td>
                    <td style={{ fontWeight: 600, color: "#1a2e20" }}>{row.ProductName ?? "—"}</td>
                    <td><span className="cat-badge">{row.CategoryName ?? row.Category ?? "—"}</span></td>
                    <td><span className="crop-badge">{row.CropName ?? row.Crop ?? "—"}</span></td>
                    <td><div className="desc-text" dangerouslySetInnerHTML={{ __html: row.Description ?? "—" }} /></td>
                    <td>
                      <div className={`toggle-wrap ${statusLoadingId === row.ProductKeyID ? "loading" : ""}`}>
                        <label className="toggle">
                          <input type="checkbox" checked={row.Status === 1} onChange={() => toggleStatus(row)} />
                          <span className="toggle-slider" />
                        </label>
                        <span className={`toggle-lbl ${row.Status === 1 ? "active" : "inactive"}`}>{row.Status === 1 ? "Active" : "Inactive"}</span>
                      </div>
                    </td>
                    <td>
                      <div className="action-btns">
                        <button className="act-btn edit" data-tooltip="Edit Product" aria-label="Edit Product" onClick={() => openEdit(row)}>
                          <i className="ph ph-pencil-simple" />
                        </button>
                        <button
                          className="act-btn img"
                          data-tooltip="Product Images"
                          aria-label="Product Images"
                          onClick={() => router.push(`/admin/product-images?productKeyID=${row.ProductKeyID}&productName=${encodeURIComponent(row.ProductName ?? "")}`)}
                        >
                          <i className="ph ph-images" />
                        </button>
                        <button
                          className="act-btn unit"
                          data-tooltip="Product Sizes"
                          aria-label="Product Sizes"
                          onClick={() => router.push(`/admin/product-size?productKeyID=${row.ProductKeyID}&productName=${encodeURIComponent(row.ProductName ?? "")}`)}
                        >
                          <i className="ph ph-stack" />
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
              <div className="pagination-info">Showing <b>{(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)}</b> of <b>{filtered.length}</b> products</div>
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

        {/* Add/Edit Modal */}
        {modal === "form" && (
          <div className="modal-backdrop">
            <div className="modal-box" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>{editKeyID ? "Edit Product" : "Add Product"}</h3>
                <button className="modal-close" onClick={closeModal}><i className="ph ph-x" /></button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>Product Name <span className="req-star">*</span></span>
                    <span className="char-count">{form.productName.length}/100</span>
                  </label>
                  <input
                    className={`form-control${errors.productName ? " error" : ""}`}
                    placeholder="e.g. Koncert-G Biofertilizer"
                    value={form.productName}
                    maxLength={100}
                    onChange={e => { const v = e.target.value.replace(/^\s+/, '').slice(0, 100); setForm(f => ({ ...f, productName: v })); setErrors(p => ({ ...p, productName: "" })); }}
                    onKeyDown={e => { if (e.key === " " && form.productName.length === 0) e.preventDefault(); }}
                    autoFocus
                  />
                  {errors.productName && <div className="error-msg">{errors.productName}</div>}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Category <span className="req-star">*</span></label>
                    <select
                      className={`form-control${errors.categoryKeyID ? " error" : ""}`}
                      value={form.categoryKeyID}
                      onChange={e => { setForm(f => ({ ...f, categoryKeyID: e.target.value })); setErrors(p => ({ ...p, categoryKeyID: "" })); }}
                    >
                      <option value="">— Select Category —</option>
                      {categories.map((c, i) => (
                        <option key={c.CategoryKeyID ?? i} value={c.CategoryKeyID}>{c.Category ?? c.CategoryName}</option>
                      ))}
                    </select>
                    {errors.categoryKeyID && <div className="error-msg">{errors.categoryKeyID}</div>}
                  </div>
                  <div className="form-group">
                    <label>Crop <span className="req-star">*</span></label>
                    <select
                      className={`form-control${errors.cropKeyID ? " error" : ""}`}
                      value={form.cropKeyID}
                      onChange={e => { setForm(f => ({ ...f, cropKeyID: e.target.value })); setErrors(p => ({ ...p, cropKeyID: "" })); }}
                    >
                      <option value="">— Select Crop —</option>
                      {crops.map((c, i) => (
                        <option key={c.CropKeyID ?? i} value={c.CropKeyID}>{c.Crop ?? c.CropName}</option>
                      ))}
                    </select>
                    {errors.cropKeyID && <div className="error-msg">{errors.cropKeyID}</div>}
                  </div>
                </div>

                <div className="form-group">
                  <label>Description <span className="req-star">*</span></label>
                  <div className={`ck-editor-wrapper${errors.description ? " error" : ""}`}>
                    <RichTextEditor
                      editorKey={editKeyID ?? "new-product"}
                      value={form.description}
                      onChange={handleEditorChange}
                      hasError={!!errors.description}
                    />
                  </div>
                  {errors.description && <div className="error-msg">{errors.description}</div>}
                </div>

                {/* Product flags */}
                <div className="form-group">
                  <label>Product Tags</label>
                  <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 6 }}>
                    {[
                      { key: "isSeasonal", label: "Seasonal" },
                      { key: "isTrending", label: "Trending" },
                      { key: "isBestSeller", label: "Best Seller" },
                    ].map(({ key, label }) => (
                      <label key={key} style={{ display: "flex", alignItems: "center", gap: 7, cursor: "pointer", fontSize: "0.85rem", fontWeight: 600, color: "#333" }}>
                        <input
                          type="checkbox"
                          checked={form[key] === 1}
                          onChange={e => setForm(f => ({ ...f, [key]: e.target.checked ? 1 : 0 }))}
                          style={{ width: 16, height: 16, accentColor: "#1a5c38", cursor: "pointer" }}
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-cancel" onClick={closeModal} disabled={savingLoading}>Cancel</button>
                <button className="btn-save" onClick={handleSave} disabled={savingLoading || !isFormValid}>
                  {savingLoading ? <><span className="spin" /> Saving…</> : (editKeyID ? "Save Changes" : "Add Product")}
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