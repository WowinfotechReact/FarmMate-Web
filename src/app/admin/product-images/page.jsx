"use client";
import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import {
  ProductImageListApi,
  AddProductImageApi,
  ChangeProductImageStatusApi,
} from "@/services/ProductImage/productImageService";

const PAGE_SIZE = 6;

function ProductImagesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productKeyID = searchParams.get("productKeyID") ?? "";
  const productName = searchParams.get("productName") ?? "Product";

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [toast, setToast] = useState(null);
  const [savingLoading, setSavingLoading] = useState(false);
  const [statusLoadingId, setStatusLoadingId] = useState(null);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const fetchList = useCallback(async () => {
    if (!productKeyID) return;
    setLoading(true);
    const { data, error } = await ProductImageListApi({ pageNo: 0, pageSize: 1000, productKeyID });
    if (data) {
      const list = Array.isArray(data.responseData?.data) ? data.responseData.data
        : Array.isArray(data.data) ? data.data
        : Array.isArray(data) ? data : [];
      setRows(list);
      setTotalCount(data.totalCount ?? list.length ?? 0);
    } else {
      setRows([]);
    }
    setLoading(false);
  }, [productKeyID]);

  useEffect(() => { fetchList(); }, [fetchList]);

  const openAdd = () => { setImageFile(null); setImagePreview(null); setModal(true); };
  const closeModal = () => { setModal(false); setImageFile(null); setImagePreview(null); };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImagePreview(URL.createObjectURL(file));
    setImageFile(file);
  };

  const handleSave = async () => {
    if (!imageFile) { showToast("Please select an image.", "error"); return; }
    setSavingLoading(true);
    const { data, error } = await AddProductImageApi({ productKeyID, productImages: imageFile });
    if (data) {
      showToast("Image uploaded successfully.");
      closeModal(); fetchList();
    } else { showToast(error || "Failed to upload image.", "error"); }
    setSavingLoading(false);
  };

  const getRowKeyID = (row) => row.ProductImageKeyID ?? row.productImageKeyID ?? row.KeyID ?? row.keyID ?? null;
  const getRowStatus = (row) => row.Status ?? row.status ?? row.IsActive ?? 0;

  const MAX_ACTIVE_IMAGES = 4;

  const toggleStatus = async (row) => {
    const keyID = getRowKeyID(row);
    if (!keyID) { showToast("Cannot update: image key not found.", "error"); return; }

    const isCurrentlyActive = getRowStatus(row) === 1;

    // If trying to activate, make sure we don't exceed the max active limit
    if (!isCurrentlyActive) {
      const activeCount = rows.filter(r => getRowStatus(r) === 1).length;
      if (activeCount >= MAX_ACTIVE_IMAGES) {
        showToast(`Only ${MAX_ACTIVE_IMAGES} images can be active at a time. Deactivate one first.`, "error");
        return;
      }
    }

    setStatusLoadingId(keyID);
    const { data, error } = await ChangeProductImageStatusApi(keyID);
    if (data) {
      setRows(prev => prev.map(r => getRowKeyID(r) === keyID
        ? { ...r, Status: getRowStatus(r) === 1 ? 0 : 1 }
        : r
      ));
      showToast("Status updated.");
    } else { showToast(error || "Failed to update status.", "error"); }
    setStatusLoadingId(null);
  };

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <>
      <Helmet>
        <title>Product Images | Agri Search Admin</title>
      </Helmet>
      <style>{`
        .pi-page { font-family:'Inter','Segoe UI',sans-serif; }
        .progress-wrap { display:none !important; }
        .pi-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:20px; flex-wrap:wrap; gap:12px; }
        .pi-back { display:flex; align-items:center; gap:8px; }
        .pi-back-btn { width:34px; height:34px; border:1.5px solid #dde5d9; border-radius:8px; background:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; color:#555; }
        .pi-back-btn:hover { border-color:#1a5c38; color:#1a5c38; }
        .pi-title h2 { font-size:1.2rem; font-weight:700; color:#1a2e20; margin:0; }
        .pi-title p { font-size:0.78rem; color:#6b7c6b; margin:2px 0 0; }
        .btn-add { display:flex; align-items:center; gap:7px; background:#1a5c38; color:#fff; border:none; border-radius:8px; padding:10px 18px; font-size:0.85rem; font-weight:600; cursor:pointer; white-space:nowrap; }
        .btn-add:hover { background:#14472b; }
        /* Stats */
        .pi-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-bottom:20px; }
        .pi-stat { background:#fff; border:1px solid #e4ede8; border-radius:10px; padding:14px 16px; display:flex; align-items:center; gap:10px; }
        .pi-stat-icon { width:36px; height:36px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:1rem; flex-shrink:0; }
        .pi-stat-val { font-size:1.3rem; font-weight:700; color:#1a2e20; line-height:1; }
        .pi-stat-lbl { font-size:0.72rem; color:#6b7c6b; margin-top:2px; }
        /* Image grid */
        .pi-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; margin-bottom:20px; }
        .pi-card { background:#fff; border:1px solid #e4ede8; border-radius:12px; overflow:hidden; }
        .pi-img-wrap { width:100%; aspect-ratio:4/3; background:#f0f9f4; display:flex; align-items:center; justify-content:center; overflow:hidden; }
        .pi-img-wrap img { width:100%; height:100%; object-fit:contain; }
        .pi-img-wrap .pi-no-img { font-size:2rem; color:#c3e6d0; }
        .pi-card-footer { padding:10px 12px; display:flex; align-items:center; justify-content:space-between; }
        .toggle-wrap { display:flex; align-items:center; gap:6px; }
        .toggle { position:relative; width:34px; height:18px; display:inline-block; cursor:pointer; }
        .toggle input { opacity:0; width:0; height:0; }
        .toggle-slider { position:absolute; inset:0; background:#ddd; border-radius:20px; transition:background 0.2s; }
        .toggle-slider::before { content:""; position:absolute; width:12px; height:12px; left:3px; top:3px; background:#fff; border-radius:50%; transition:transform 0.2s; }
        .toggle input:checked + .toggle-slider { background:#1a5c38; }
        .toggle input:checked + .toggle-slider::before { transform:translateX(16px); }
        .toggle-lbl { font-size:0.72rem; font-weight:600; }
        .toggle-lbl.active { color:#1a5c38; }
        .toggle-lbl.inactive { color:#aaa; }
        .toggle-wrap.loading { opacity:0.5; pointer-events:none; }
        /* Skeleton grid */
        .pi-skeleton { background:linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%); background-size:200% 100%; animation:shimmer 1.2s infinite; border-radius:12px; aspect-ratio:4/3; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        .pi-empty { text-align:center; padding:56px 20px; color:#aaa; grid-column:1/-1; }
        .pi-empty i { font-size:2.5rem; display:block; margin-bottom:10px; }
        /* Pagination */
        .pagination-row { display:flex; align-items:center; justify-content:space-between; padding:14px 0; flex-wrap:wrap; gap:10px; }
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
        .modal-box { background:#fff; border-radius:14px; width:100%; max-width:440px; box-shadow:0 24px 64px rgba(0,0,0,0.2); animation:modalIn 0.18s ease; overflow:hidden; }
        @keyframes modalIn { from{opacity:0;transform:translateY(14px) scale(0.98)} to{opacity:1;transform:translateY(0) scale(1)} }
        .modal-header { padding:18px 22px 14px; border-bottom:1px solid #e4ede8; display:flex; align-items:center; justify-content:space-between; }
        .modal-header h3 { font-size:1rem; font-weight:700; color:#1a2e20; margin:0; }
        .modal-close { width:30px; height:30px; border:none; background:#f3f7f3; border-radius:7px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:#555; }
        .modal-body { padding:20px 22px; }
        .modal-footer { padding:14px 22px; border-top:1px solid #e4ede8; display:flex; justify-content:flex-end; gap:10px; }
        .img-upload-area { border:2px dashed #c3e6d0; border-radius:10px; padding:24px; text-align:center; cursor:pointer; transition:border-color 0.2s,background 0.2s; position:relative; overflow:hidden; }
        .img-upload-area:hover { border-color:#1a5c38; background:#f0f9f4; }
        .img-upload-area input { position:absolute; inset:0; opacity:0; cursor:pointer; }
        .img-upload-area i { font-size:1.8rem; color:#1a5c38; display:block; margin-bottom:8px; }
        .img-upload-area p { font-size:0.8rem; color:#6b7c6b; margin:0; }
        .img-preview { width:100%; height:140px; object-fit:contain; border-radius:8px; margin-bottom:8px; background:#f0f9f4; }
        .btn-cancel { padding:9px 18px; border:1.5px solid #dde5d9; border-radius:8px; background:#fff; font-size:0.85rem; font-weight:600; color:#555; cursor:pointer; }
        .btn-save { padding:9px 20px; border:none; border-radius:8px; background:#1a5c38; color:#fff; font-size:0.85rem; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:7px; }
        .btn-save:hover { background:#14472b; }
        .btn-save:disabled { opacity:0.7; cursor:not-allowed; }
        .spin { width:14px; height:14px; border:2px solid rgba(255,255,255,0.4); border-top-color:#fff; border-radius:50%; animation:sp 0.7s linear infinite; }
        @keyframes sp { to{transform:rotate(360deg)} }
        .toast { position:fixed; bottom:28px; right:28px; padding:12px 18px; border-radius:10px; font-size:0.83rem; font-weight:600; color:#fff; z-index:9999; display:flex; align-items:center; gap:8px; box-shadow:0 8px 24px rgba(0,0,0,0.15); }
        .toast.success { background:#1a5c38; }
        .toast.error { background:#dc2626; }
        @media(max-width:640px) { .pi-grid{grid-template-columns:1fr 1fr;} .pi-stats{grid-template-columns:1fr 1fr;} }
      `}</style>

      <div className="pi-page">
        {/* Header */}
        <div className="pi-header">
          <div className="pi-back">
            <button className="pi-back-btn" onClick={() => router.push("/admin/products")}>
              <i className="ph ph-arrow-left" />
            </button>
            <div className="pi-title">
              <h2>Product Images</h2>
              <p>{productName}</p>
            </div>
          </div>
          <button className="btn-add" onClick={openAdd}>
            <i className="ph ph-plus" /> Add Image
          </button>
        </div>

        {/* Stats */}
        <div className="pi-stats">
          {[
            { label: "Total Images", val: totalCount, icon: "ph-images", bg: "#e8f5ee", color: "#1a5c38" },
            { label: "Active", val: rows.filter(r => getRowStatus(r) === 1).length, icon: "ph-check-circle", bg: "#eff6ff", color: "#2563eb" },
            { label: "Inactive", val: rows.filter(r => getRowStatus(r) !== 1).length, icon: "ph-pause-circle", bg: "#fef2f2", color: "#dc2626" },
          ].map(s => (
            <div className="pi-stat" key={s.label}>
              <div className="pi-stat-icon" style={{ background: s.bg, color: s.color }}><i className={`ph ${s.icon}`} /></div>
              <div><div className="pi-stat-val">{s.val}</div><div className="pi-stat-lbl">{s.label}</div></div>
            </div>
          ))}
        </div>

        {/* Image grid */}
        {!loading && paginated.length === 0 ? (
          <div className="pi-empty">
            <i className="ph ph-images" />
            <p>No images uploaded yet. Click "Add Image" to upload.</p>
          </div>
        ) : (
          <div className="pi-grid">
            {loading ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="pi-skeleton" />
            )) : paginated.map((row, idx) => {
              const keyID = getRowKeyID(row);
              const isActive = getRowStatus(row) === 1;
              // Try every possible image field name the API might return
              const imgSrc = row.ProductImage ?? row.productImage
                ?? row.ImageUrl ?? row.imageUrl
                ?? row.ImageURL ?? row.imageURL
                ?? row.Image ?? row.image
                ?? row.ImagePath ?? row.imagePath
                ?? row.FilePath ?? row.filePath
                ?? row.Url ?? row.url ?? null;

              return (
                <div key={keyID ?? `img-${idx}`} className="pi-card">
                  <div className="pi-img-wrap">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt="Product"
                        onError={e => { e.currentTarget.style.display = "none"; e.currentTarget.nextSibling?.style && (e.currentTarget.nextSibling.style.display = "flex"); }}
                      />
                    ) : null}
                    <i className="ph ph-image pi-no-img" style={{ display: imgSrc ? "none" : "block" }} />
                  </div>
                  <div className="pi-card-footer">
                    <div className={`toggle-wrap ${statusLoadingId === keyID ? "loading" : ""}`}>
                      <label className="toggle">
                        <input type="checkbox" checked={isActive} onChange={() => toggleStatus(row)} />
                        <span className="toggle-slider" />
                      </label>
                      <span className={`toggle-lbl ${isActive ? "active" : "inactive"}`}>
                        {isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && rows.length > PAGE_SIZE && (
          <div className="pagination-row">
            <div className="pagination-info">Showing <b>{(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, rows.length)}</b> of <b>{rows.length}</b> images</div>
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

        {/* Upload Modal */}
        {modal && (
          <div className="modal-backdrop" onClick={closeModal}>
            <div className="modal-box" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Add Product Image</h3>
                <button className="modal-close" onClick={closeModal}><i className="ph ph-x" /></button>
              </div>
              <div className="modal-body">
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
                      <p>Click to upload product image<br />
                        <span style={{ fontSize: "0.7rem", color: "#aaa" }}>PNG, JPG, WEBP recommended</span>
                      </p>
                    </>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-cancel" onClick={closeModal} disabled={savingLoading}>Cancel</button>
                <button className="btn-save" onClick={handleSave} disabled={savingLoading}>
                  {savingLoading ? <><span className="spin" /> Uploading…</> : "Upload Image"}
                </button>
              </div>
            </div>
          </div>
        )}

        {toast && <div className={`toast ${toast.type}`}><i className={`ph ${toast.type === "success" ? "ph-check-circle" : "ph-warning-circle"}`} />{toast.msg}</div>}
      </div>
    </>
  );
}

export default function ProductImagesPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center", color: "#aaa" }}>Loading…</div>}>
      <ProductImagesContent />
    </Suspense>
  );
}