"use client";
import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  OfferListApi,
  AddOfferApi,
  GetOfferModalApi,
  ChangeOfferStatusApi,
} from "@/services/OfferSection/offerSectionService";

const EMPTY = {
  offerSectionKeyID: null,
  offerTitle: "",
  cta: "",
  offerAmount: "",
  offerSectionImage1: null,
  offerSectionImage2: null,
  offerSectionImage3: null,
};
const PAGE_SIZE = 5;

function ImageUploadSlot({ label, file, preview, onChange, required = false, error = false }) {
  return (
    <div className="form-group">
      <label>{label} {required && <span className="req-star">*</span>}</label>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ 
          width: 72, 
          height: 56, 
          background: "#f3f7f3", 
          border: error ? "2px solid #dc2626" : "1.5px dashed #dde5d9", 
          borderRadius: 8, 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center", 
          overflow: "hidden", 
          flexShrink: 0 
        }}>
          {preview
            ? <img src={preview} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            : <i className="ph ph-image" style={{ fontSize: "1.3rem", color: error ? "#dc2626" : "#ccc" }} />}
        </div>
        <label style={{ padding: "6px 12px", background: "#f0f9f4", border: "1.5px solid #c3e6d0", borderRadius: 8, fontSize: "0.8rem", fontWeight: 600, color: "#1a5c38", cursor: "pointer" }}>
          <i className="ph ph-upload" /> {file ? "Change" : "Upload"}
          <input type="file" accept="image/*" style={{ display: "none" }} onChange={onChange} />
        </label>
        {file && <span style={{ fontSize: "0.75rem", color: "#888", maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{file.name}</span>}
      </div>
    </div>
  );
}

export default function OfferSectionPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [modal, setModal] = useState(null);
  const [editKeyID, setEditKeyID] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [previews, setPreviews] = useState({ img1: null, img2: null, img3: null });
  const [errors, setErrors] = useState({});
  const [savingLoading, setSavingLoading] = useState(false);
  const [statusLoadingId, setStatusLoadingId] = useState(null);
  const [filterStatus, setFilterStatus] = useState("All");

  const showToast = (msg, type = "success") => {
    type === "success" ? toast.success(msg) : toast.error(msg);
  };

  // ── Fetch list ──
  const fetchList = useCallback(async (keyword = "") => {
    setLoading(true);
    const { data, error } = await OfferListApi({ pageNo: 0, pageSize: 1000, searchKeyword: keyword });
    if (data) {
      const list = Array.isArray(data.responseData?.data) ? data.responseData.data
        : Array.isArray(data.responseData) ? data.responseData
        : Array.isArray(data.data) ? data.data
        : Array.isArray(data) ? data : [];
      setRows(list);
      setTotalCount(data.totalCount ?? list.length ?? 0);
    } else {
      showToast(error || "Failed to load offers.", "error");
      setRows([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchList(""); }, [fetchList]);
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchList(search); }, 400);
    return () => clearTimeout(t);
  }, [search, fetchList]);

  // ── Modal ──
  const openAdd = () => {
    setForm(EMPTY);
    setPreviews({ img1: null, img2: null, img3: null });
    setErrors({});
    setEditKeyID(null);
    setModal("form");
  };

  const openEdit = async (row) => {
    const keyID = row.OfferSectionKeyID ?? row.offerSectionKeyID;
    setEditKeyID(keyID);
    setErrors({});

    // Prefill from row data
    setForm({
      offerSectionKeyID: keyID,
      offerTitle: row.OfferTitle ?? row.offerTitle ?? "",
      cta: row.CTA ?? row.cta ?? "",
      offerAmount: String(row.OfferAmount ?? row.offerAmount ?? ""),
      offerSectionImage1: null,
      offerSectionImage2: null,
      offerSectionImage3: null,
    });
    setPreviews({
      img1: row.OfferSectionImage1 ?? row.offerSectionImage1 ?? null,
      img2: row.OfferSectionImage2 ?? row.offerSectionImage2 ?? null,
      img3: row.OfferSectionImage3 ?? row.offerSectionImage3 ?? null,
    });
    setModal("form");

    // Fetch full data
    const { data } = await GetOfferModalApi(keyID);
    if (data) {
      const d = data?.responseData?.data ?? data?.responseData ?? data?.data ?? {};
      if (Object.keys(d).length > 0) {
        setForm(f => ({
          ...f,
          offerTitle: d.OfferTitle ?? d.offerTitle ?? f.offerTitle,
          cta: d.CTA ?? d.cta ?? f.cta,
          offerAmount: String(d.OfferAmount ?? d.offerAmount ?? f.offerAmount),
        }));
        setPreviews({
          img1: d.OfferSectionImage1 ?? d.offerSectionImage1 ?? null,
          img2: d.OfferSectionImage2 ?? d.offerSectionImage2 ?? null,
          img3: d.OfferSectionImage3 ?? d.offerSectionImage3 ?? null,
        });
      }
    }
  };

  const closeModal = () => {
    setModal(null);
    setEditKeyID(null);
    setForm(EMPTY);
    setErrors({});
    setPreviews({ img1: null, img2: null, img3: null });
  };

  const handleImg = (slot, e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      showToast("Please upload a valid image file.", "error");
      return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast("Image size should be less than 5MB.", "error");
      return;
    }
    
    setForm(f => ({ ...f, [slot]: file }));
    setPreviews(p => ({
      ...p,
      [slot === "offerSectionImage1" ? "img1" : slot === "offerSectionImage2" ? "img2" : "img3"]: URL.createObjectURL(file)
    }));
    
    // Clear any existing error for this field
    setErrors(p => ({ ...p, [slot]: "" }));
  };

  // ── Validate ──
  const validate = () => {
    const e = {};
    
    // Title validation
    if (!form.offerTitle.trim()) e.offerTitle = "Offer title is required.";
    else if (form.offerTitle.trim().length > 100) e.offerTitle = "Offer title must not exceed 100 characters.";

    // CTA validation
    if (!form.cta.trim()) e.cta = "CTA (Call To Action) is required.";
    else if (form.cta.trim().length > 30) e.cta = "CTA must not exceed 30 characters.";

    // Amount validation
    if (!form.offerAmount || form.offerAmount.trim() === "") {
      e.offerAmount = "Offer amount is required.";
    } else if (isNaN(Number(form.offerAmount)) || Number(form.offerAmount) <= 0) {
      e.offerAmount = "Please enter a valid positive amount.";
    } else if (!/^\d{1,6}(\.\d{1,2})?$/.test(form.offerAmount.trim())) {
      e.offerAmount = "Offer amount must be at most 6 digits.";
    }
    
    // Image validation - all three images are mandatory
    if (!form.offerSectionImage1 && !previews.img1) {
      e.offerSectionImage1 = "Image 1 is required.";
    }
    if (!form.offerSectionImage2 && !previews.img2) {
      e.offerSectionImage2 = "Image 2 is required.";
    }
    if (!form.offerSectionImage3 && !previews.img3) {
      e.offerSectionImage3 = "Image 3 is required.";
    }
    
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Save ──
  const handleSave = async () => {
    if (!validate()) return;
    setSavingLoading(true);
    
    // Check if we're setting this offer as active and if there's already an active one
    const isActive = true; // New offers are created as active by default
    const activeOfferExists = rows.some(r => {
      const status = r.Status ?? r.status ?? 0;
      const keyID = r.OfferSectionKeyID ?? r.offerSectionKeyID;
      return status === 1 && keyID !== editKeyID; // Exclude current offer if editing
    });

    // If there's already an active offer and we're creating/updating as active
    if (activeOfferExists && isActive) {
      const confirmDeactivate = window.confirm(
        "Another offer is currently active. Would you like to deactivate it and activate this one instead?"
      );
      if (!confirmDeactivate) {
        setSavingLoading(false);
        return;
      }
    }

    try {
      const { data, error } = await AddOfferApi({
        offerSectionKeyID: editKeyID ?? null,
        offerTitle: form.offerTitle.trim(),
        cta: form.cta.trim(),
        offerAmount: form.offerAmount.trim(),
        offerSectionImage1: form.offerSectionImage1,
        offerSectionImage2: form.offerSectionImage2,
        offerSectionImage3: form.offerSectionImage3,
      });
      
      if (data && (data.statusCode === 200 || data.statusCode === 201)) {
        const msg = data.message ?? data.Message ?? (editKeyID ? "Offer updated successfully." : "Offer added successfully.");
        showToast(msg);
        closeModal();
        if (!editKeyID) setPage(1);
        
        // If we need to deactivate the old active offer, do it here
        if (activeOfferExists && isActive) {
          // Find the active offer and deactivate it
          const activeOffer = rows.find(r => {
            const status = r.Status ?? r.status ?? 0;
            const keyID = r.OfferSectionKeyID ?? r.offerSectionKeyID;
            return status === 1 && keyID !== editKeyID;
          });
          if (activeOffer) {
            await ChangeOfferStatusApi(activeOffer.OfferSectionKeyID ?? activeOffer.offerSectionKeyID);
          }
        }
        
        fetchList(search);
      } else {
        showToast(data?.errorMessage ?? data?.message ?? error ?? "Failed to save offer.", "error");
      }
    } catch (error) {
      showToast("An error occurred while saving the offer.", "error");
    } finally {
      setSavingLoading(false);
    }
  };

  // ── Change Status ──
  const toggleStatus = async (row) => {
    const keyID = row.OfferSectionKeyID ?? row.offerSectionKeyID;
    const currentStatus = row.Status ?? row.status ?? 0;
    const newStatus = currentStatus === 1 ? 0 : 1;
    
    // If trying to activate, check if another offer is already active
    if (newStatus === 1) {
      const activeOfferExists = rows.some(r => {
        const status = r.Status ?? r.status ?? 0;
        const rKeyID = r.OfferSectionKeyID ?? r.offerSectionKeyID;
        return status === 1 && rKeyID !== keyID;
      });
      
      if (activeOfferExists) {
        const confirmDeactivate = window.confirm(
          "Another offer is currently active. Do you want to deactivate it and activate this one?"
        );
        if (!confirmDeactivate) {
          return;
        }
        
        // Deactivate the currently active offer
        const activeOffer = rows.find(r => {
          const status = r.Status ?? r.status ?? 0;
          const rKeyID = r.OfferSectionKeyID ?? r.offerSectionKeyID;
          return status === 1 && rKeyID !== keyID;
        });
        
        if (activeOffer) {
          setStatusLoadingId(activeOffer.OfferSectionKeyID ?? activeOffer.offerSectionKeyID);
          await ChangeOfferStatusApi(activeOffer.OfferSectionKeyID ?? activeOffer.offerSectionKeyID);
          setStatusLoadingId(null);
        }
      }
    }
    
    setStatusLoadingId(keyID);
    
    // Optimistic update
    setRows(prev => prev.map(r =>
      (r.OfferSectionKeyID ?? r.offerSectionKeyID) === keyID
        ? { ...r, Status: newStatus }
        : newStatus === 1 ? { ...r, Status: 0 } : r
    ));

    try {
      const { data } = await ChangeOfferStatusApi(keyID);
      if (data && (data.statusCode === 200 || data.statusCode === 201)) {
        showToast(data.message ?? "Status updated.");
        fetchList(search);
      } else {
        showToast(data?.errorMessage ?? "Failed to update status.", "error");
        fetchList(search);
      }
    } catch (error) {
      showToast("Failed to update status.", "error");
      fetchList(search);
    } finally {
      setStatusLoadingId(null);
    }
  };

  const isFormValid =
    form.offerTitle.trim().length > 0 && form.offerTitle.trim().length <= 100 &&
    form.cta.trim().length > 0 && form.cta.trim().length <= 30 &&
    /^\d{1,6}(\.\d{1,2})?$/.test(form.offerAmount.trim()) && Number(form.offerAmount) > 0 &&
    (!!form.offerSectionImage1 || !!previews.img1) &&
    (!!form.offerSectionImage2 || !!previews.img2) &&
    (!!form.offerSectionImage3 || !!previews.img3);

  // ── Filter and Pagination ──
  const filtered = (Array.isArray(rows) ? rows : []).filter(r =>
    filterStatus === "All" ||
    (filterStatus === "Active" ? (r.Status ?? r.status) === 1 : (r.Status ?? r.status) === 0)
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const activeCount = rows.filter(r => (r.Status ?? r.status) === 1).length;
  const inactiveCount = rows.filter(r => (r.Status ?? r.status) === 0).length;

  return (
    <div className="pu-page">
      <Helmet>
        <title>Offer Section | Agri Search Admin</title>
      </Helmet>
      {/* ── Stats ── */}
      <div className="pu-stats">
        {[
          { label: "Total Offers", val: totalCount, icon: "ph-tag", bg: "#e8f5ee", color: "#1a5c38" },
          { label: "Active", val: activeCount, icon: "ph-check-circle", bg: "#eff6ff", color: "#2563eb" },
          { label: "Inactive", val: inactiveCount, icon: "ph-pause-circle", bg: "#fef2f2", color: "#dc2626" },
        ].map(s => (
          <div
            className="pu-stat"
            key={s.label}
            onClick={() => {
              if (s.label === "Total Offers") setFilterStatus("All");
              else if (s.label === "Active") setFilterStatus("Active");
              else if (s.label === "Inactive") setFilterStatus("Inactive");
              setPage(1);
            }}
            style={{ cursor: "pointer", outline: filterStatus === (s.label === "Total Offers" ? "All" : s.label) ? "2px solid #1a5c38" : "none", outlineOffset: "-1px" }}
          >
            <div className="pu-stat-icon" style={{ background: s.bg, color: s.color }}><i className={`ph ${s.icon}`} /></div>
            <div><div className="pu-stat-val">{s.val}</div><div className="pu-stat-lbl">{s.label}</div></div>
          </div>
        ))}
      </div>

      {/* ── Filters ── */}
      <div className="pu-filters">
        <div className="filter-search">
          <i className="ph ph-magnifying-glass" />
          <input placeholder="Search offers…" value={search} onChange={e => { setSearch(e.target.value.replace(/^\s+/, '')); setPage(1); }} />
        </div>
        <select className="filter-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
        <button className="btn-add" onClick={openAdd}><i className="ph ph-plus" /> Add Offer</button>
      </div>

      {/* ── Table ── */}
      <div className="pu-table-wrap">
        <div style={{ overflowX: "auto" }}>
          <table className="pu-table">
            <thead>
              <tr>
                <th>Sr No</th>
                <th>Image</th>
                <th>Offer Title</th>
                <th>CTA</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td><div className="skeleton" style={{ width: 28, height: 28, borderRadius: 7 }} /></td>
                  <td><div className="skeleton" style={{ width: 52, height: 40, borderRadius: 6 }} /></td>
                  <td><div className="skeleton" style={{ width: "40%" }} /></td>
                  <td><div className="skeleton" style={{ width: "30%" }} /></td>
                  <td><div className="skeleton" style={{ width: "25%" }} /></td>
                  <td><div className="skeleton" style={{ width: 80 }} /></td>
                  <td><div className="skeleton" style={{ width: 60 }} /></td>
                </tr>
              )) : paginated.length === 0 ? (
                <tr><td colSpan={7}><div className="pu-empty"><i className="ph ph-tag" /><p>No offers found. Add your first offer.</p></div></td></tr>
              ) : paginated.map((row, i) => {
                const keyID = row.OfferSectionKeyID ?? row.offerSectionKeyID;
                const title = row.OfferTitle ?? row.offerTitle ?? "—";
                const cta = row.CTA ?? row.cta ?? "—";
                const amount = row.OfferAmount ?? row.offerAmount;
                const img = row.OfferSectionImage1 ?? row.offerSectionImage1;
                const status = row.Status ?? row.status ?? 1;
                const isActive = status === 1;

                return (
                  <tr key={keyID ?? i}>
                    <td><div className="sr-no">{(safePage - 1) * PAGE_SIZE + i + 1}</div></td>
                    <td>
                      {img ? (
                        <div className="offer-thumb-wrap">
                          <img src={img} alt={title} className="offer-thumb" onError={e => { e.target.style.display = "none"; }} />
                          <img src={img} alt="" className="offer-thumb-zoom" />
                        </div>
                      ) : (
                        <div className="offer-thumb-placeholder"><i className="ph ph-image" /></div>
                      )}
                    </td>
                    <td><span className="offer-title">{title}</span></td>
                    <td><span className="cta-badge">{cta}</span></td>
                    <td>{amount != null && amount !== "" ? `₹${Number(amount).toLocaleString("en-IN")}` : "—"}</td>
                    <td>
                      <div className={`toggle-wrap ${statusLoadingId === keyID ? "loading" : ""}`}>
                        <label className="toggle">
                          <input 
                            type="checkbox" 
                            checked={isActive} 
                            onChange={() => toggleStatus(row)}
                            disabled={statusLoadingId === keyID}
                          />
                          <span className="toggle-slider" />
                        </label>
                        <span className={`toggle-lbl ${isActive ? "active" : "inactive"}`}>
                          {isActive ? "Active" : "Inactive"}
                        </span>
                        {isActive && <span className="active-badge">(Active)</span>}
                      </div>
                    </td>
                    <td>
                      <div className="action-btns">
                        <button className="act-btn edit" title="Edit" onClick={() => openEdit(row)}><i className="ph ph-pencil-simple" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ── */}
        {!loading && filtered.length > 0 && (
          <div className="pagination-row">
            <div className="pagination-info">
              Showing <b>{(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)}</b> of <b>{filtered.length}</b> offers
            </div>
            <div className="pagination-btns">
              <button className="pg-btn" onClick={() => setPage(safePage - 1)} disabled={safePage <= 1}>
                <i className="ph ph-caret-left" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => {
                if (n === 1 || n === totalPages || (n >= safePage - 1 && n <= safePage + 1))
                  return <button key={n} className={`pg-btn ${n === safePage ? "active" : ""}`} onClick={() => setPage(n)}>{n}</button>;
                if (n === safePage - 2 || n === safePage + 2) return <span key={n} className="pg-dots">…</span>;
                return <span key={n} style={{ display: "none" }} />;
              })}
              <button className="pg-btn" onClick={() => setPage(safePage + 1)} disabled={safePage >= totalPages}>
                <i className="ph ph-caret-right" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Modal ── */}
      {modal === "form" && (
        <div className="modal-backdrop">
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editKeyID ? "Edit Offer" : "Add Offer"}</h3>
              <button className="modal-close" onClick={closeModal}><i className="ph ph-x" /></button>
            </div>
            <div className="modal-body">
              {/* Images */}
              <ImageUploadSlot
                label="Image 1"
                required={true}
                file={form.offerSectionImage1}
                preview={previews.img1}
                onChange={(e) => handleImg("offerSectionImage1", e)}
                error={!!errors.offerSectionImage1}
              />
              {errors.offerSectionImage1 && <div className="error-msg">{errors.offerSectionImage1}</div>}
              
              <ImageUploadSlot
                label="Image 2"
                required={true}
                file={form.offerSectionImage2}
                preview={previews.img2}
                onChange={(e) => handleImg("offerSectionImage2", e)}
                error={!!errors.offerSectionImage2}
              />
              {errors.offerSectionImage2 && <div className="error-msg">{errors.offerSectionImage2}</div>}

              <ImageUploadSlot
                label="Image 3"
                required={true}
                file={form.offerSectionImage3}
                preview={previews.img3}
                onChange={(e) => handleImg("offerSectionImage3", e)}
                error={!!errors.offerSectionImage3}
              />
              {errors.offerSectionImage3 && <div className="error-msg">{errors.offerSectionImage3}</div>}

              {/* Offer Title */}
              <div className="form-group">
                <label>Offer Title <span className="req-star">*</span></label>
                <input
                  className={`form-control${errors.offerTitle ? " error" : ""}`}
                  placeholder="e.g. Summer Special Offer"
                  value={form.offerTitle}
                  maxLength={100}
                  onChange={e => {
                    const v = e.target.value.replace(/^\s+/, '').slice(0, 100);
                    setForm(f => ({ ...f, offerTitle: v }));
                    setErrors(p => ({ ...p, offerTitle: "" }));
                  }}
                  onKeyDown={e => { if (e.key === " " && form.offerTitle.length === 0) e.preventDefault(); }}
                  autoFocus
                />
                {errors.offerTitle && <div className="error-msg">{errors.offerTitle}</div>}
              </div>

              {/* CTA */}
              <div className="form-group">
                <label>CTA (Call To Action) <span className="req-star">*</span></label>
                <input
                  className={`form-control${errors.cta ? " error" : ""}`}
                  placeholder="e.g. Shop Now"
                  value={form.cta}
                  maxLength={30}
                  onChange={e => {
                    const v = e.target.value.replace(/^\s+/, '').slice(0, 30);
                    setForm(f => ({ ...f, cta: v }));
                    setErrors(p => ({ ...p, cta: "" }));
                  }}
                  onKeyDown={e => { if (e.key === " " && form.cta.length === 0) e.preventDefault(); }}
                />
                {errors.cta && <div className="error-msg">{errors.cta}</div>}
              </div>

              {/* Offer Amount */}
              <div className="form-group">
                <label>Offer Amount (₹) <span className="req-star">*</span></label>
                <input
                  className={`form-control${errors.offerAmount ? " error" : ""}`}
                  type="text"
                  inputMode="decimal"
                  placeholder="e.g. 250"
                  value={form.offerAmount}
                  onChange={e => {
                    let val = e.target.value.replace(/[^0-9.]/g, "");
                    const firstDot = val.indexOf(".");
                    if (firstDot !== -1) val = val.slice(0, firstDot + 1) + val.slice(firstDot + 1).replace(/\./g, "");
                    let [intPart, decPart] = val.split(".");
                    if (intPart.length > 6) intPart = intPart.slice(0, 6);
                    if (decPart !== undefined) decPart = decPart.slice(0, 2);
                    val = decPart !== undefined ? `${intPart}.${decPart}` : intPart;
                    setForm(f => ({ ...f, offerAmount: val }));
                    setErrors(p => ({ ...p, offerAmount: "" }));
                  }}
                />
                {errors.offerAmount && <div className="error-msg">{errors.offerAmount}</div>}
                <div className="form-hint">Enter the discount or minimum order amount (max 6 digits)</div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModal} disabled={savingLoading}>Cancel</button>
              <button className="btn-save" onClick={handleSave} disabled={savingLoading || !isFormValid}>
                {savingLoading ? <><span className="spin" /> Saving…</> : (editKeyID ? "Save Changes" : "Add Offer")}
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer position="top-right" autoClose={3000} theme="colored" />

      {/* ── Styles ── */}
      <style>{`
        /* ── Same as Product Unit page ── */
        .pu-page{font-family:'Inter','Segoe UI',sans-serif;padding:0;}
        .progress-wrap{display:none!important;}
        .pu-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:20px;}
        .pu-stat{background:#fff;border:1.5px solid #e4ede8;border-radius:10px;padding:16px 18px;display:flex;align-items:center;gap:12px;transition:box-shadow 0.15s;}
        .pu-stat:hover{box-shadow:0 4px 16px rgba(0,0,0,0.07);}
        .pu-stat-icon{width:38px;height:38px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0;}
        .pu-stat-val{font-size:1.4rem;font-weight:700;color:#1a2e20;line-height:1;}
        .pu-stat-lbl{font-size:0.73rem;color:#6b7c6b;margin-top:2px;}
        .pu-filters{display:flex;gap:10px;margin-bottom:18px;flex-wrap:wrap;}
        .filter-search{display:flex;align-items:center;gap:8px;background:#fff;border:1.5px solid #dde5d9;border-radius:8px;padding:8px 12px;flex:1;min-width:180px;}
        .filter-search input{border:none;outline:none;font-size:0.85rem;color:#333;background:none;width:100%;}
        .filter-search i{color:#888;font-size:0.9rem;}
        .filter-select{border:1.5px solid #dde5d9;border-radius:8px;padding:8px 14px;font-size:0.85rem;color:#333;background:#fff;outline:none;cursor:pointer;}
        .btn-add{display:flex;align-items:center;gap:7px;background:#1a5c38;color:#fff;border:none;border-radius:8px;padding:10px 18px;font-size:0.85rem;font-weight:600;cursor:pointer;white-space:nowrap;}
        .btn-add:hover{background:#14472b;}
        .pu-table-wrap{background:#fff;border-radius:12px;border:1px solid #e4ede8;overflow:hidden;}
        .pu-table{width:100%;border-collapse:collapse;font-size:0.83rem;}
        .pu-table th{text-align:left;padding:11px 16px;font-size:0.71rem;font-weight:700;color:#6b7c6b;text-transform:uppercase;letter-spacing:0.5px;background:#f9fbf9;border-bottom:1px solid #e4ede8;}
        .pu-table td{padding:13px 16px;color:#333;border-bottom:1px solid #f0f4f0;vertical-align:middle;}
        .pu-table tr:last-child td{border-bottom:none;}
        .pu-table tr:hover td{background:#fafcfa;}
        .sr-no{width:28px;height:28px;background:#f0f9f4;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:700;color:#1a5c38;}
        .offer-thumb{width:52px;height:40px;object-fit:cover;border-radius:6px;border:1px solid #e4ede8;display:block;}
        .offer-thumb-placeholder{width:52px;height:40px;background:#f3f7f3;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#ccc;font-size:1.1rem;border:1px solid #e4ede8;}
        .offer-thumb-wrap{position:relative;display:inline-block;cursor:zoom-in;}
        .offer-thumb-zoom{display:none;position:absolute;top:50%;left:calc(100% + 12px);transform:translateY(-50%);width:220px;height:160px;object-fit:cover;border-radius:10px;border:3px solid #fff;box-shadow:0 12px 32px rgba(0,0,0,0.28);z-index:30;background:#fff;}
        .offer-thumb-wrap:hover .offer-thumb-zoom{display:block;}
        .offer-title{font-weight:600;color:#1a2e20;}
        .cta-badge{display:inline-block;background:#e8f5ee;color:#1a5c38;padding:2px 10px;border-radius:12px;font-size:0.78rem;font-weight:600;}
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
        .active-badge{font-size:0.7rem;color:#1a5c38;font-weight:600;background:#e8f5ee;padding:2px 8px;border-radius:10px;}
        .action-btns{display:flex;gap:6px;}
        .act-btn{width:30px;height:30px;border-radius:7px;border:1.5px solid #e4ede8;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:0.9rem;transition:all 0.15s;}
        .act-btn.edit{color:#1a5c38;}
        .act-btn:hover{border-color:currentColor;background:#f9f9f9;}
        .skeleton{background:linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%);background-size:200% 100%;animation:shimmer 1.2s infinite;border-radius:6px;height:16px;}
        @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
        .pu-empty{text-align:center;padding:56px 20px;color:#aaa;}
        .pu-empty i{font-size:2.5rem;display:block;margin-bottom:10px;}
        .pagination-row{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-top:1px solid #f0f4f0;flex-wrap:wrap;gap:10px;}
        .pagination-info{font-size:0.78rem;color:#6b7c6b;}
        .pagination-info b{color:#1a2e20;}
        .pagination-btns{display:flex;align-items:center;gap:4px;}
        .pg-btn{min-width:32px;height:32px;border-radius:7px;border:1.5px solid #e4ede8;background:#fff;font-size:0.82rem;font-weight:600;color:#555;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0 8px;transition:all 0.15s;}
        .pg-btn:hover:not(:disabled){border-color:#1a5c38;color:#1a5c38;background:#f0f9f4;}
        .pg-btn.active{background:#1a5c38;border-color:#1a5c38;color:#fff;}
        .pg-btn:disabled{opacity:0.35;cursor:not-allowed;}
        .pg-dots{font-size:0.82rem;color:#aaa;padding:0 4px;}

        /* Modal */
        .modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,0.45);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;}
        .modal-box{background:#fff;border-radius:14px;width:100%;max-width:480px;box-shadow:0 24px 64px rgba(0,0,0,0.2);animation:modalIn 0.18s ease;overflow:hidden;max-height:90vh;overflow-y:auto;}
        @keyframes modalIn{from{opacity:0;transform:translateY(14px) scale(0.98)}to{opacity:1;transform:translateY(0) scale(1)}}
        .modal-header{padding:18px 22px 14px;border-bottom:1px solid #e4ede8;display:flex;align-items:center;justify-content:space-between;}
        .modal-header h3{font-size:1rem;font-weight:700;color:#1a2e20;margin:0;}
        .modal-close{width:30px;height:30px;border:none;background:#f3f7f3;border-radius:7px;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#555;}
        .modal-body{padding:20px 22px;display:flex;flex-direction:column;gap:14px;}
        .modal-footer{padding:14px 22px;border-top:1px solid #e4ede8;display:flex;justify-content:flex-end;gap:10px;}
        .form-group{display:flex;flex-direction:column;gap:4px;}
        .form-group label{display:block;font-size:0.78rem;font-weight:600;color:#333;margin-bottom:2px;}
        .form-group label .req-star{color:#e53e3e;}
        .form-control{width:100%;border:1.5px solid #dde5d9;border-radius:8px;padding:9px 12px;font-size:0.85rem;color:#333;outline:none;transition:border-color 0.2s,box-shadow 0.2s;font-family:inherit;}
        .form-control:focus{border-color:#1a5c38;box-shadow:0 0 0 3px rgba(26,92,56,0.1);}
        .form-control.error{border-color:#dc2626;}
        .error-msg{font-size:0.73rem;color:#dc2626;margin-top:2px;}
        .form-hint{font-size:0.7rem;color:#888;margin-top:1px;}
        .btn-cancel{padding:9px 18px;border:1.5px solid #dde5d9;border-radius:8px;background:#fff;font-size:0.85rem;font-weight:600;color:#555;cursor:pointer;}
        .btn-save{padding:9px 20px;border:none;border-radius:8px;background:#1a5c38;color:#fff;font-size:0.85rem;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:7px;}
        .btn-save:hover{background:#14472b;}
        .btn-save:disabled,.btn-cancel:disabled{opacity:0.7;cursor:not-allowed;}
        .spin{width:14px;height:14px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:sp 0.7s linear infinite;}
        @keyframes sp{to{transform:rotate(360deg)}}
        @media(max-width:640px){.pu-stats{grid-template-columns:1fr 1fr;}}
      `}</style>
    </div>
  );
}