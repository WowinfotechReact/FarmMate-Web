"use client";
import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { ConsultationListApi } from "@/services/Consultation/consultationService";

const PAGE_SIZE = 5;

export default function ConsultationPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [toast, setToast] = useState(null);
  const [viewModal, setViewModal] = useState(null);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const fetchList = useCallback(async (keyword = "") => {
    setLoading(true);
    const { data, error } = await ConsultationListApi({ pageNo: 0, pageSize: 1000, searchKeyword: keyword });
    if (data) {
      const list = Array.isArray(data.responseData?.data) ? data.responseData.data
        : Array.isArray(data.data) ? data.data
        : Array.isArray(data) ? data : [];
      setRows(list);
      setTotalCount(data.totalCount ?? list.length ?? 0);
    } else {
      showToast(error || "Failed to load consultations.", "error");
      setRows([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchList(""); }, [fetchList]);
  useEffect(() => { const t = setTimeout(() => { setPage(1); fetchList(search); }, 400); return () => clearTimeout(t); }, [search, fetchList]);

  const formatDate = (iso) => iso ? new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

  const filtered = rows.filter(r => {
    const q = search.toLowerCase();
    return !q || [r.FirstName, r.LastName, r.Email, r.MobileNumber, r.CropName, r.ConsultationTopic]
      .some(v => v?.toLowerCase().includes(q));
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <>
      <Helmet>
        <title>Consultation | Agri Search Admin</title>
      </Helmet>
      <style>{`
        .con-page { font-family:'Inter','Segoe UI',sans-serif; }
        .progress-wrap { display:none !important; }
        .con-stats { display:grid; grid-template-columns:repeat(2,1fr); gap:14px; margin-bottom:20px; }
        .con-stat { background:#fff; border:1px solid #e4ede8; border-radius:10px; padding:16px 18px; display:flex; align-items:center; gap:12px; }
        .con-stat-icon { width:38px; height:38px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:1.1rem; }
        .con-stat-val { font-size:1.4rem; font-weight:700; color:#1a2e20; line-height:1; }
        .con-stat-lbl { font-size:0.73rem; color:#6b7c6b; margin-top:2px; }
        .con-filters { display:flex; gap:10px; margin-bottom:18px; }
        .filter-search { display:flex; align-items:center; gap:8px; background:#fff; border:1.5px solid #dde5d9; border-radius:8px; padding:8px 12px; flex:1; }
        .filter-search input { border:none; outline:none; font-size:0.85rem; color:#333; background:none; width:100%; }
        .filter-search i { color:#888; font-size:0.9rem; }
        .con-table-wrap { background:#fff; border-radius:12px; border:1px solid #e4ede8; overflow:hidden; }
        .con-table { width:100%; border-collapse:collapse; font-size:0.83rem; }
        .con-table th { text-align:left; padding:11px 16px; font-size:0.71rem; font-weight:700; color:#6b7c6b; text-transform:uppercase; letter-spacing:0.5px; background:#f9fbf9; border-bottom:1px solid #e4ede8; }
        .con-table td { padding:13px 16px; color:#333; border-bottom:1px solid #f0f4f0; vertical-align:middle; }
        .con-table tr:last-child td { border-bottom:none; }
        .con-table tr:hover td { background:#fafcfa; }
        .sr-no { width:28px; height:28px; background:#f0f9f4; border-radius:7px; display:flex; align-items:center; justify-content:center; font-size:0.75rem; font-weight:700; color:#1a5c38; }
        .topic-badge { display:inline-block; padding:3px 9px; border-radius:20px; font-size:0.72rem; font-weight:600; background:#f0f9f4; color:#1a5c38; border:1px solid #c3e6d0; }
        .contact-cell .c-email { color:#2563eb; font-size:0.78rem; }
        .contact-cell .c-phone { font-size:0.75rem; color:#888; margin-top:2px; }
        .act-btn { width:30px; height:30px; border-radius:7px; border:1.5px solid #e4ede8; background:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:0.9rem; color:#2563eb; }
        .act-btn:hover { border-color:#2563eb; background:#f0f9ff; }
        .skeleton { background:linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%); background-size:200% 100%; animation:shimmer 1.2s infinite; border-radius:6px; height:16px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        .con-empty { text-align:center; padding:56px 20px; color:#aaa; }
        .con-empty i { font-size:2.5rem; display:block; margin-bottom:10px; }
        .pagination-row { display:flex; align-items:center; justify-content:space-between; padding:14px 16px; border-top:1px solid #f0f4f0; flex-wrap:wrap; gap:10px; }
        .pagination-info { font-size:0.78rem; color:#6b7c6b; }
        .pagination-info b { color:#1a2e20; }
        .pagination-btns { display:flex; align-items:center; gap:4px; }
        .pg-btn { min-width:32px; height:32px; border-radius:7px; border:1.5px solid #e4ede8; background:#fff; font-size:0.82rem; font-weight:600; color:#555; cursor:pointer; display:flex; align-items:center; justify-content:center; padding:0 8px; transition:all 0.15s; }
        .pg-btn:hover:not(:disabled) { border-color:#1a5c38; color:#1a5c38; background:#f0f9f4; }
        .pg-btn.active { background:#1a5c38; border-color:#1a5c38; color:#fff; }
        .pg-btn:disabled { opacity:0.35; cursor:not-allowed; }
        .pg-dots { font-size:0.82rem; color:#aaa; padding:0 4px; }
        /* View modal */
        .modal-backdrop { position:fixed; inset:0; background:rgba(0,0,0,0.45); z-index:1000; display:flex; align-items:center; justify-content:center; padding:20px; }
        .modal-box { background:#fff; border-radius:14px; width:100%; max-width:480px; box-shadow:0 24px 64px rgba(0,0,0,0.2); overflow:hidden; animation:modalIn 0.18s ease; }
        @keyframes modalIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        .modal-header { padding:16px 20px; border-bottom:1px solid #e4ede8; display:flex; align-items:center; justify-content:space-between; }
        .modal-header h3 { font-size:0.95rem; font-weight:700; color:#1a2e20; margin:0; }
        .modal-close { width:28px; height:28px; border:none; background:#f3f7f3; border-radius:6px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:#555; }
        .modal-body { padding:18px 20px; }
        .detail-row { display:flex; margin-bottom:12px; gap:12px; }
        .detail-label { font-size:0.75rem; font-weight:700; color:#888; text-transform:uppercase; min-width:120px; }
        .detail-value { font-size:0.83rem; color:#1a2e20; font-weight:500; }
        .toast { position:fixed; bottom:28px; right:28px; padding:12px 18px; border-radius:10px; font-size:0.83rem; font-weight:600; color:#fff; z-index:9999; display:flex; align-items:center; gap:8px; box-shadow:0 8px 24px rgba(0,0,0,0.15); }
        .toast.success { background:#1a5c38; }
        .toast.error { background:#dc2626; }
      `}</style>

      <div className="con-page">
        <div className="con-stats">
          {[
            { label: "Total Consultations", val: totalCount, icon: "ph-headset", bg: "#e8f5ee", color: "#1a5c38" },
            { label: "Showing", val: filtered.length, icon: "ph-funnel", bg: "#eff6ff", color: "#2563eb" },
          ].map(s => (
            <div className="con-stat" key={s.label}>
              <div className="con-stat-icon" style={{ background: s.bg, color: s.color }}><i className={`ph ${s.icon}`} /></div>
              <div><div className="con-stat-val">{s.val}</div><div className="con-stat-lbl">{s.label}</div></div>
            </div>
          ))}
        </div>

        <div className="con-filters">
          <div className="filter-search">
            <i className="ph ph-magnifying-glass" />
            <input placeholder="Search by name, email, crop, topic…" value={search} onChange={e => { setSearch(e.target.value.replace(/^\s+/, '')); setPage(1); }} />
          </div>
        </div>

        <div className="con-table-wrap">
          <div style={{ overflowX: "auto" }}>
            <table className="con-table">
              <thead>
                <tr>
                  <th>Sr No</th>
                  <th>Name</th>
                  <th>Email/Phone No</th>
                  <th>Crop</th>
                  <th>Topic</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }).map((_, j) => <td key={j}><div className="skeleton" style={{ width: j === 0 ? 28 : "70%", height: j === 0 ? 28 : 16, borderRadius: j === 0 ? 7 : 6 }} /></td>)}
                  </tr>
                )) : paginated.length === 0 ? (
                  <tr><td colSpan={7}><div className="con-empty"><i className="ph ph-headset" /><p>No consultations found.</p></div></td></tr>
                ) : paginated.map((row, i) => (
                  <tr key={row.ConsultationKeyID ?? row.ConsultationID ?? i}>
                    <td><div className="sr-no">{(safePage - 1) * PAGE_SIZE + i + 1}</div></td>
                    <td style={{ fontWeight: 600, color: "#1a2e20" }}>{[row.FirstName, row.LastName].filter(Boolean).join(" ") || "—"}</td>
                    <td>
                      <div className="contact-cell">
                        <div className="c-email">{row.Email ?? "—"}</div>
                        <div className="c-phone">{row.MobileNumber ?? "—"}</div>
                      </div>
                    </td>
                    <td style={{ fontSize: "0.8rem" }}>{row.CropName ?? row.Crop ?? "—"}</td>
                    <td><span className="topic-badge">{row.ConsultationTopic ?? "—"}</span></td>
                    <td style={{ fontSize: "0.78rem", color: "#888" }}>{formatDate(row.CreatedOn)}</td>
                    <td>
                      <button className="act-btn" title="View" onClick={() => setViewModal(row)}>
                        <i className="ph ph-eye" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!loading && filtered.length > 0 && (
            <div className="pagination-row">
              <div className="pagination-info">Showing <b>{(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)}</b> of <b>{filtered.length}</b> consultations</div>
              <div className="pagination-btns">
                <button className="pg-btn" onClick={() => setPage(safePage - 1)} disabled={safePage <= 1}><i className="ph ph-caret-left" /></button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => {
                  if (n === 1 || n === totalPages || (n >= safePage - 1 && n <= safePage + 1))
                    return <button key={n} className={`pg-btn ${n === safePage ? "active" : ""}`} onClick={() => setPage(n)}>{n}</button>;
                  if (n === safePage - 2 || n === safePage + 2) return <span key={n} className="pg-dots">…</span>;
                  return null;
                })}
                <button className="pg-btn" onClick={() => setPage(safePage + 1)} disabled={safePage >= totalPages}><i className="ph ph-caret-right" /></button>
              </div>
            </div>
          )}
        </div>

        {/* View Details Modal */}
        {viewModal && (
          <div className="modal-backdrop" onClick={() => setViewModal(null)}>
            <div className="modal-box" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Consultation Details</h3>
                <button className="modal-close" onClick={() => setViewModal(null)}><i className="ph ph-x" /></button>
              </div>
              <div className="modal-body">
                {[
                  ["Name", [viewModal.FirstName, viewModal.LastName].filter(Boolean).join(" ")],
                  ["Email", viewModal.Email],
                  ["Mobile", viewModal.MobileNumber],
                  ["Crop", viewModal.CropName ?? viewModal.Crop],
                  ["Topic", viewModal.ConsultationTopic],
                  ["Description", viewModal.Description],
                  ["Date", formatDate(viewModal.CreatedOn)],
                ].map(([label, value]) => (
                  <div className="detail-row" key={label}>
                    <div className="detail-label">{label}</div>
                    <div className="detail-value">{value || "—"}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {toast && <div className={`toast ${toast.type}`}><i className={`ph ${toast.type === "success" ? "ph-check-circle" : "ph-warning-circle"}`} />{toast.msg}</div>}
      </div>
    </>
  );
}