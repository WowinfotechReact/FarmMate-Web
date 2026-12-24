"use client";
import { useState, useEffect, useCallback, Suspense } from "react";
import { Helmet } from "react-helmet-async";
import { useSearchParams, useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  ProductSizeListApi,
  AddProductSizeApi,
  GetProductSizeModelApi,
  ChangeProductSizeStatusApi,
} from "@/services/ProductSize/productSizeService";
import { ProductUnitLookupApi } from "@/services/ProductUnit/productUnitService";

const PAGE_SIZE = 5;
const EMPTY = { productSize: "", productUnitKeyID: "", price: "", discountPercentage: "" };

function ProductSizeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productKeyID = searchParams.get("productKeyID") ?? "";
  const productName = searchParams.get("productName") ?? "Product";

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
  const [unitOptions, setUnitOptions] = useState([]);

  const showToast = (msg, type = "success") => {
    if (type === "success") toast.success(msg);
    else toast.error(msg);
  };

  const fetchList = useCallback(async (keyword = "") => {
    if (!productKeyID) return;
    setLoading(true);
    const { data } = await ProductSizeListApi({ pageNo: 0, pageSize: 1000, searchKeyword: keyword, productKeyID });
    if (data) {
      const list = Array.isArray(data.responseData?.data) ? data.responseData.data
        : Array.isArray(data.data) ? data.data
        : Array.isArray(data) ? data : [];
      setRows(list);
      setTotalCount(data.totalCount ?? list.length ?? 0);
    } else { setRows([]); }
    setLoading(false);
  }, [productKeyID]);

  // Load units lookup on mount
  useEffect(() => {
    fetchList("");
    const loadUnits = async () => {
      const { data } = await ProductUnitLookupApi();
      if (data) {
        const list = Array.isArray(data.responseData?.data) ? data.responseData.data
          : Array.isArray(data.responseData) ? data.responseData
          : Array.isArray(data.data) ? data.data
          : Array.isArray(data) ? data : [];
        setUnitOptions(list);
      }
    };
    loadUnits();
  }, [fetchList]);

  useEffect(() => { const t = setTimeout(() => { setPage(1); fetchList(search); }, 400); return () => clearTimeout(t); }, [search, fetchList]);

  const openAdd = () => { setForm(EMPTY); setErrors({}); setEditKeyID(null); setModal("form"); };
  const openEdit = async (row) => {
    const keyID = row.ProductSizeKeyID;
    const { data, error } = await GetProductSizeModelApi(keyID);
    if (data) {
      const d = data.responseData ?? data;
      setForm({
        productSize: d.ProductSize ?? d.productSize ?? row.ProductSize ?? "",
        productUnitKeyID: d.ProductUnitKeyID ?? d.productUnitKeyID ?? row.ProductUnitKeyID ?? "",
        price: String(d.Price ?? d.price ?? row.Price ?? ""),
        discountPercentage: String(d.DiscountPercentage ?? d.discountPercentage ?? row.DiscountPercentage ?? ""),
      });
      setEditKeyID(keyID); setErrors({}); setModal("form");
    } else { showToast(error || "Failed to load size details.", "error"); }
  };
  const closeModal = () => { setModal(null); setEditKeyID(null); };

  const validate = () => {
    const e = {};

    // Size — numbers only, no characters, max 6 digits
    const sizeVal = form.productSize.trim();
    if (!sizeVal) {
      e.productSize = "Size is required.";
    } else if (!/^\d{1,6}(\.\d{1,2})?$/.test(sizeVal)) {
      e.productSize = "Size must be a number with at most 6 digits (e.g. 500, 1, 250).";
    } else if (Number(sizeVal) <= 0) {
      e.productSize = "Size must be greater than 0.";
    }

    // Unit
    if (!form.productUnitKeyID) e.productUnitKeyID = "Unit is required.";

    // Price — numbers only, no characters, max 8 digits, up to 2 decimal places
    const priceVal = form.price.toString().trim();
    if (!priceVal) {
      e.price = "Price is required.";
    } else if (!/^\d{1,8}(\.\d{1,2})?$/.test(priceVal)) {
      e.price = "Price must be a number with at most 8 digits (e.g. 499, 1200.50).";
    } else if (Number(priceVal) <= 0) {
      e.price = "Price must be greater than 0.";
    }

    // Discount — optional but if filled must be numeric 0-100
    const discVal = form.discountPercentage.toString().trim();
    if (discVal && discVal !== "0") {
      if (!/^\d+(\.\d+)?$/.test(discVal)) {
        e.discountPercentage = "Discount must be a number only (e.g. 10, 15.5).";
      } else if (Number(discVal) < 0 || Number(discVal) > 100) {
        e.discountPercentage = "Discount must be between 0 and 100.";
      }
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const isFormValid =
    /^\d{1,6}(\.\d{1,2})?$/.test(form.productSize.trim()) && Number(form.productSize) > 0 &&
    !!form.productUnitKeyID &&
    /^\d{1,8}(\.\d{1,2})?$/.test(form.price.toString().trim()) && Number(form.price) > 0 &&
    (form.discountPercentage.toString().trim() === "" ||
      (/^\d+(\.\d+)?$/.test(form.discountPercentage.toString().trim()) &&
        Number(form.discountPercentage) >= 0 && Number(form.discountPercentage) <= 100));

  const handleSave = async () => {
    if (!validate()) return;
    setSavingLoading(true);
    const { data, error } = await AddProductSizeApi({
      productSizeKeyID: editKeyID ?? null,
      productSize: form.productSize.trim(),
      productKeyID,
      productUnitKeyID: form.productUnitKeyID,
      price: Number(form.price),
      discountPercentage: Number(form.discountPercentage) || 0,
    });
    if (data && (data.statusCode === 200 || data.statusCode === 201)) {
      const msg = data.message ?? data.Message
        ?? (editKeyID ? "Size updated successfully." : "Size added successfully.");
      showToast(msg);
      closeModal(); if (!editKeyID) setPage(1); fetchList(search);
    } else {
      showToast(data?.errorMessage ?? data?.message ?? error ?? "Failed to save size.", "error");
    }
    setSavingLoading(false);
  };

  const toggleStatus = async (row) => {
    const keyID = row.ProductSizeKeyID;
    setStatusLoadingId(keyID);
    const { data, error } = await ChangeProductSizeStatusApi(keyID);
    if (data) {
      setRows(prev => prev.map(r => r.ProductSizeKeyID === keyID ? { ...r, Status: r.Status === 1 ? 0 : 1 } : r));
      showToast("Status updated.");
    } else { showToast(error || "Failed.", "error"); }
    setStatusLoadingId(null);
  };

  const getUnitLabel = (keyID) => {
    const u = unitOptions.find(o => (o.ProductUnitKeyID ?? o.productUnitKeyID ?? o.keyID) === keyID);
    return u ? (u.ProductUnit ?? u.productUnit ?? u.label ?? keyID) : keyID ?? "—";
  };

  const filtered = (Array.isArray(rows) ? rows : []).filter(r =>
    filterStatus === "All" || (filterStatus === "Active" ? r.Status === 1 : r.Status === 0)
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const formatPrice = (val) => val != null ? `₹${Number(val).toLocaleString("en-IN")}` : "—";

  const sanitizeNumeric = (raw, maxIntDigits) => {
    let val = raw.replace(/[^0-9.]/g, "");
    const firstDot = val.indexOf(".");
    if (firstDot !== -1) val = val.slice(0, firstDot + 1) + val.slice(firstDot + 1).replace(/\./g, "");
    let [intPart, decPart] = val.split(".");
    if (intPart.length > maxIntDigits) intPart = intPart.slice(0, maxIntDigits);
    if (decPart !== undefined) decPart = decPart.slice(0, 2);
    return decPart !== undefined ? `${intPart}.${decPart}` : intPart;
  };

  return (
    <>
      <Helmet>
        <title>Product Size | Agri Search Admin</title>
      </Helmet>
      <style>{`
        .ps-page{font-family:'Inter','Segoe UI',sans-serif;}
        .progress-wrap{display:none!important;}
        .ps-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;}
        .ps-back{display:flex;align-items:center;gap:10px;}
        .ps-back-btn{width:34px;height:34px;border:1.5px solid #dde5d9;border-radius:8px;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#555;}
        .ps-back-btn:hover{border-color:#1a5c38;color:#1a5c38;}
        .ps-title h2{font-size:1.2rem;font-weight:700;color:#1a2e20;margin:0;}
        .ps-title p{font-size:0.78rem;color:#6b7c6b;margin:2px 0 0;}
        .btn-add{display:flex;align-items:center;gap:7px;background:#1a5c38;color:#fff;border:none;border-radius:8px;padding:10px 18px;font-size:0.85rem;font-weight:600;cursor:pointer;white-space:nowrap;}
        .btn-add:hover{background:#14472b;}
        .ps-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:20px;}
        .ps-stat{background:#fff;border:1px solid #e4ede8;border-radius:10px;padding:16px 18px;display:flex;align-items:center;gap:12px;}
        .ps-stat-icon{width:38px;height:38px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0;}
        .ps-stat-val{font-size:1.4rem;font-weight:700;color:#1a2e20;line-height:1;}
        .ps-stat-lbl{font-size:0.73rem;color:#6b7c6b;margin-top:2px;}
        .ps-filters{display:flex;gap:10px;margin-bottom:18px;flex-wrap:wrap;}
        .filter-search{display:flex;align-items:center;gap:8px;background:#fff;border:1.5px solid #dde5d9;border-radius:8px;padding:8px 12px;flex:1;min-width:180px;}
        .filter-search input{border:none;outline:none;font-size:0.85rem;color:#333;background:none;width:100%;}
        .filter-search i{color:#888;font-size:0.9rem;}
        .filter-select{border:1.5px solid #dde5d9;border-radius:8px;padding:8px 14px;font-size:0.85rem;color:#333;background:#fff;outline:none;cursor:pointer;}
        .ps-table-wrap{background:#fff;border-radius:12px;border:1px solid #e4ede8;overflow:hidden;}
        .ps-table{width:100%;border-collapse:collapse;font-size:0.83rem;}
        .ps-table th{text-align:left;padding:11px 16px;font-size:0.71rem;font-weight:700;color:#6b7c6b;text-transform:uppercase;letter-spacing:0.5px;background:#f9fbf9;border-bottom:1px solid #e4ede8;}
        .ps-table td{padding:13px 16px;color:#333;border-bottom:1px solid #f0f4f0;vertical-align:middle;}
        .ps-table tr:last-child td{border-bottom:none;}
        .ps-table tr:hover td{background:#fafcfa;}
        .sr-no{width:28px;height:28px;background:#f0f9f4;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:700;color:#1a5c38;}
        .size-chip{display:inline-flex;align-items:center;gap:4px;background:#f0f9f4;border:1px solid #c3e6d0;border-radius:7px;padding:4px 10px;font-size:0.82rem;font-weight:700;color:#1a5c38;}
        .size-chip .unit{font-weight:400;color:#6b7c6b;font-size:0.78rem;}
        .price-cell{font-weight:700;color:#1a2e20;}
        .toggle-wrap{display:flex;align-items:center;gap:8px;}
        .toggle{position:relative;width:38px;height:20px;display:inline-block;cursor:pointer;}
        .toggle input{opacity:0;width:0;height:0;}
        .toggle-slider{position:absolute;inset:0;background:#ddd;border-radius:20px;transition:background 0.2s;}
        .toggle-slider::before{content:"";position:absolute;width:14px;height:14px;left:3px;top:3px;background:#fff;border-radius:50%;transition:transform 0.2s;}
        .toggle input:checked+.toggle-slider{background:#1a5c38;}
        .toggle input:checked+.toggle-slider::before{transform:translateX(18px);}
        .toggle-lbl{font-size:0.75rem;font-weight:600;}
        .toggle-lbl.active{color:#1a5c38;}
        .toggle-lbl.inactive{color:#aaa;}
        .toggle-wrap.loading{opacity:0.5;pointer-events:none;}
        .action-btns{display:flex;gap:6px;}
        .act-btn{width:30px;height:30px;border-radius:7px;border:1.5px solid #e4ede8;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:0.9rem;transition:all 0.15s;}
        .act-btn.edit{color:#1a5c38;}
        .act-btn:hover{border-color:currentColor;background:#f9f9f9;}
        .skeleton{background:linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%);background-size:200% 100%;animation:shimmer 1.2s infinite;border-radius:6px;height:16px;}
        @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
        .ps-empty{text-align:center;padding:56px 20px;color:#aaa;}
        .ps-empty i{font-size:2.5rem;display:block;margin-bottom:10px;}
        .pagination-row{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-top:1px solid #f0f4f0;flex-wrap:wrap;gap:10px;}
        .pagination-info{font-size:0.78rem;color:#6b7c6b;}
        .pagination-info b{color:#1a2e20;}
        .pagination-btns{display:flex;align-items:center;gap:4px;}
        .pg-btn{min-width:32px;height:32px;border-radius:7px;border:1.5px solid #e4ede8;background:#fff;font-size:0.82rem;font-weight:600;color:#555;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0 8px;transition:all 0.15s;}
        .pg-btn:hover:not(:disabled){border-color:#1a5c38;color:#1a5c38;background:#f0f9f4;}
        .pg-btn.active{background:#1a5c38;border-color:#1a5c38;color:#fff;}
        .pg-btn:disabled{opacity:0.35;cursor:not-allowed;}
        .pg-dots{font-size:0.82rem;color:#aaa;padding:0 4px;}
        .modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,0.45);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;}
        .modal-box{background:#fff;border-radius:14px;width:100%;max-width:480px;max-height:90vh;overflow-y:auto;box-shadow:0 24px 64px rgba(0,0,0,0.2);animation:modalIn 0.18s ease;}
        @keyframes modalIn{from{opacity:0;transform:translateY(14px) scale(0.98)}to{opacity:1;transform:translateY(0) scale(1)}}
        .modal-header{padding:18px 22px 14px;border-bottom:1px solid #e4ede8;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;background:#fff;z-index:1;}
        .modal-header h3{font-size:1rem;font-weight:700;color:#1a2e20;margin:0;}
        .modal-close{width:30px;height:30px;border:none;background:#f3f7f3;border-radius:7px;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#555;}
        .modal-body{padding:20px 22px;}
        .modal-footer{padding:14px 22px;border-top:1px solid #e4ede8;display:flex;justify-content:flex-end;gap:10px;position:sticky;bottom:0;background:#fff;}
        .form-row{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
        .form-group{margin-bottom:15px;}
        .form-group label{display:block;font-size:0.78rem;font-weight:600;color:#333;margin-bottom:5px;}
        .form-group label span{color:#e53e3e;}
        .form-control{width:100%;border:1.5px solid #dde5d9;border-radius:8px;padding:9px 12px;font-size:0.85rem;color:#333;outline:none;transition:border-color 0.2s,box-shadow 0.2s;font-family:inherit;}
        .form-control:focus{border-color:#1a5c38;box-shadow:0 0 0 3px rgba(26,92,56,0.1);}
        .form-control.error{border-color:#dc2626;}
        .error-msg{font-size:0.73rem;color:#dc2626;margin-top:4px;}
        .form-hint{font-size:0.72rem;color:#888;margin-top:4px;}
        .btn-cancel{padding:9px 18px;border:1.5px solid #dde5d9;border-radius:8px;background:#fff;font-size:0.85rem;font-weight:600;color:#555;cursor:pointer;}
        .btn-save{padding:9px 20px;border:none;border-radius:8px;background:#1a5c38;color:#fff;font-size:0.85rem;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:7px;}
        .btn-save:hover{background:#14472b;}
        .btn-save:disabled{opacity:0.7;cursor:not-allowed;}
        .spin{width:14px;height:14px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:sp 0.7s linear infinite;}
        @keyframes sp{to{transform:rotate(360deg)}}
        @media(max-width:640px){.ps-stats{grid-template-columns:1fr 1fr;}.form-row{grid-template-columns:1fr;}}
      `}</style>

      <div className="ps-page">
        {/* Header */}
        <div className="ps-header">
          <div className="ps-back">
            <button className="ps-back-btn" onClick={() => router.push("/admin/products")}>
              <i className="ph ph-arrow-left" />
            </button>
            <div className="ps-title">
              <h2>Product Sizes</h2>
              <p>{productName}</p>
            </div>
          </div>
          <button className="btn-add" onClick={openAdd}><i className="ph ph-plus" /> Add Size</button>
        </div>

        {/* Stats */}
        <div className="ps-stats">
          {[
            { label: "Total Sizes", val: totalCount, icon: "ph-stack", bg: "#e8f5ee", color: "#1a5c38" },
            { label: "Active", val: rows.filter(r => r.Status === 1).length, icon: "ph-check-circle", bg: "#eff6ff", color: "#2563eb" },
            { label: "Inactive", val: rows.filter(r => r.Status === 0).length, icon: "ph-pause-circle", bg: "#fef2f2", color: "#dc2626" },
          ].map(s => (
            <div className="ps-stat" key={s.label}>
              <div className="ps-stat-icon" style={{ background: s.bg, color: s.color }}><i className={`ph ${s.icon}`} /></div>
              <div><div className="ps-stat-val">{s.val}</div><div className="ps-stat-lbl">{s.label}</div></div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="ps-filters">
          <div className="filter-search">
            <i className="ph ph-magnifying-glass" />
            <input placeholder="Search sizes…" value={search} onChange={e => { setSearch(e.target.value.replace(/^\s+/, '')); setPage(1); }} />
          </div>
          <select className="filter-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Table */}
        <div className="ps-table-wrap">
          <div style={{ overflowX: "auto" }}>
            <table className="ps-table">
              <thead>
                <tr>
                  <th>Sr No</th>
                  <th>Size</th>
                  <th>Price</th>
                  <th>Discount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {[28, "50%", 80, 60, 80, 60].map((w, j) => (
                      <td key={j}><div className="skeleton" style={{ width: w, height: j === 0 ? 28 : 16, borderRadius: j === 0 ? 7 : 6 }} /></td>
                    ))}
                  </tr>
                )) : paginated.length === 0 ? (
                  <tr><td colSpan={6}><div className="ps-empty"><i className="ph ph-stack" /><p>No sizes added yet. Click "Add Size" to start.</p></div></td></tr>
                ) : paginated.map((row, i) => (
                  <tr key={row.ProductSizeKeyID ?? i}>
                    <td><div className="sr-no">{(safePage - 1) * PAGE_SIZE + i + 1}</div></td>
                    <td>
                      <span className="size-chip">
                        {row.ProductSize ?? "—"}
                        <span className="unit">{getUnitLabel(row.ProductUnitKeyID)}</span>
                      </span>
                    </td>
                    <td>
                      <span className="price-cell">{formatPrice(row.Price ?? row.price)}</span>
                    </td>
                    <td style={{ fontSize: "0.82rem", color: "#555" }}>
                      {(row.DiscountPercentage ?? row.discountPercentage) > 0
                        ? `${row.DiscountPercentage ?? row.discountPercentage}%`
                        : "—"}
                    </td>
                    <td>
                      <div className={`toggle-wrap ${statusLoadingId === row.ProductSizeKeyID ? "loading" : ""}`}>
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
              <div className="pagination-info">Showing <b>{(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)}</b> of <b>{filtered.length}</b> sizes</div>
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
                <h3>{editKeyID ? "Edit Size" : "Add Size"}</h3>
                <button className="modal-close" onClick={closeModal}><i className="ph ph-x" /></button>
              </div>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Size / Quantity <span>*</span></label>
                    <input
                      className={`form-control${errors.productSize ? " error" : ""}`}
                      placeholder="e.g. 500, 1, 250"
                      value={form.productSize}
                      onChange={e => {
                        const val = sanitizeNumeric(e.target.value, 6);
                        setForm(f => ({ ...f, productSize: val }));
                        setErrors(p => ({ ...p, productSize: "" }));
                      }}
                      inputMode="decimal"
                      autoFocus
                    />
                    {errors.productSize && <div className="error-msg">{errors.productSize}</div>}
                  </div>
                  <div className="form-group">
                    <label>Unit <span>*</span></label>
                    <select
                      className={`form-control${errors.productUnitKeyID ? " error" : ""}`}
                      value={form.productUnitKeyID}
                      onChange={e => { setForm(f => ({ ...f, productUnitKeyID: e.target.value })); setErrors(p => ({ ...p, productUnitKeyID: "" })); }}
                    >
                      <option value="">— Select Unit —</option>
                      {unitOptions.map((u, idx) => {
                        const keyID = u.ProductUnitKeyID ?? u.productUnitKeyID ?? u.keyID ?? u.id ?? `u-${idx}`;
                        const label = u.ProductUnit ?? u.productUnit ?? u.label ?? u.name;
                        return <option key={`unit-${keyID}-${idx}`} value={keyID}>{label}</option>;
                      })}
                    </select>
                    {errors.productUnitKeyID && <div className="error-msg">{errors.productUnitKeyID}</div>}
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Price (₹) <span>*</span></label>
                    <input
                      className={`form-control${errors.price ? " error" : ""}`}
                      type="text"
                      inputMode="decimal"
                      placeholder="e.g. 499"
                      value={form.price}
                      onChange={e => {
                        const val = sanitizeNumeric(e.target.value, 8);
                        setForm(f => ({ ...f, price: val }));
                        setErrors(p => ({ ...p, price: "" }));
                      }}
                    />
                    {errors.price && <div className="error-msg">{errors.price}</div>}
                  </div>
                  <div className="form-group">
                    <label>Discount (%)</label>
                    <input
                      className={`form-control${errors.discountPercentage ? " error" : ""}`}
                      type="text"
                      inputMode="decimal"
                      placeholder="e.g. 10"
                      value={form.discountPercentage}
                      onChange={e => {
                        const val = e.target.value.replace(/[^0-9.]/g, "");
                        setForm(f => ({ ...f, discountPercentage: val }));
                        setErrors(p => ({ ...p, discountPercentage: "" }));
                      }}
                    />
                    {errors.discountPercentage
                      ? <div className="error-msg">{errors.discountPercentage}</div>
                      : <div className="form-hint">Leave blank or 0 for no discount</div>
                    }
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-cancel" onClick={closeModal} disabled={savingLoading}>Cancel</button>
                <button className="btn-save" onClick={handleSave} disabled={savingLoading || !isFormValid}>
                  {savingLoading ? <><span className="spin" /> Saving…</> : (editKeyID ? "Save Changes" : "Add Size")}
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

export default function ProductSizePage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center", color: "#aaa" }}>Loading…</div>}>
      <ProductSizeContent />
    </Suspense>
  );
}