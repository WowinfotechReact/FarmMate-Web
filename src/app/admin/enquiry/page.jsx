"use client";
import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { EnquiryListApi, ChangeEnquiryStatusApi } from "@/services/Enquiry/enquiryService";

const PAGE_SIZE = 5;

export default function EnquiryPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [toast, setToast] = useState(null);
  const [filterStatus, setFilterStatus] = useState("All");
  const [statusLoadingId, setStatusLoadingId] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchList = useCallback(async (keyword = "") => {
    setLoading(true);
    const { data, error } = await EnquiryListApi({ pageNo: 0, pageSize: 1000, searchKeyword: keyword });
    if (data) {
      const list = Array.isArray(data.responseData?.data) ? data.responseData.data
        : Array.isArray(data.data) ? data.data
        : Array.isArray(data) ? data : [];
      setRows(list);
      setTotalCount(data.totalCount ?? list.length ?? 0);
    } else {
      showToast(error || "Failed to load enquiries.", "error");
      setRows([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchList(""); }, [fetchList]);

  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchList(search); }, 400);
    return () => clearTimeout(t);
  }, [search, fetchList]);

  const formatDate = (iso) => iso ? new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

  const toggleStatus = async (row) => {
    const keyID = row.EnquiryKeyID;
    setStatusLoadingId(keyID);
    const { data, error } = await ChangeEnquiryStatusApi(keyID);
    if (data) {
      setRows(prev => prev.map(r => r.EnquiryKeyID === keyID ? { ...r, Status: r.Status === 1 ? 0 : 1 } : r));
      showToast("Status updated.");
    } else {
      showToast(error || "Failed to update status.", "error");
    }
    setStatusLoadingId(null);
  };

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const filtered = rows.filter(r => {
    const q = search.toLowerCase();
    const matchesSearch = !q || [r.FirstName, r.LastName, r.Email, r.MobileNo, r.EnquiryMessage]
      .some(v => v?.toLowerCase().includes(q));
    const matchesStatus = filterStatus === "All" || (filterStatus === "Resolved" ? r.Status !== 1 : r.Status === 1);
    return matchesSearch && matchesStatus;
  });
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const resolvedCount = rows.filter(r => r.Status !== 1).length;
  const pendingCount = rows.filter(r => r.Status === 1).length;

  return (
    <>
      <Helmet>
        <title>Enquiry | Agri Search Admin</title>
      </Helmet>
      <style>{`
        .enq-page { font-family:'Inter','Segoe UI',sans-serif; }
        .progress-wrap { display:none !important; }
        .enq-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-bottom:20px; }
        .contact-cell .c-email { color:#2563eb; font-size:0.8rem; }
        .contact-cell .c-phone { font-size:0.75rem; color:#888; margin-top:2px; }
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
        .filter-select { border:1.5px solid #dde5d9; border-radius:8px; padding:8px 14px; font-size:0.85rem; color:#333; background:#fff; outline:none; cursor:pointer; }
        .enq-stat { background:#fff; border:1px solid #e4ede8; border-radius:10px; padding:16px 18px; display:flex; align-items:center; gap:12px; }
        .enq-stat-icon { width:38px; height:38px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:1.1rem; flex-shrink:0; }
        .enq-stat-val { font-size:1.4rem; font-weight:700; color:#1a2e20; line-height:1; }
        .enq-stat-lbl { font-size:0.73rem; color:#6b7c6b; margin-top:2px; }
        .enq-filters { display:flex; gap:10px; margin-bottom:18px; }
        .filter-search { display:flex; align-items:center; gap:8px; background:#fff; border:1.5px solid #dde5d9; border-radius:8px; padding:8px 12px; flex:1; }
        .filter-search input { border:none; outline:none; font-size:0.85rem; color:#333; background:none; width:100%; }
        .filter-search i { color:#888; font-size:0.9rem; }
        .enq-table-wrap { background:#fff; border-radius:12px; border:1px solid #e4ede8; overflow:hidden; }
        .enq-table { width:100%; border-collapse:collapse; font-size:0.83rem; }
        .enq-table th { text-align:left; padding:11px 16px; font-size:0.71rem; font-weight:700; color:#6b7c6b; text-transform:uppercase; letter-spacing:0.5px; background:#f9fbf9; border-bottom:1px solid #e4ede8; }
        .enq-table td { padding:13px 16px; color:#333; border-bottom:1px solid #f0f4f0; vertical-align:top; }
        .enq-table tr:last-child td { border-bottom:none; }
        .enq-table tr:hover td { background:#fafcfa; }
        .sr-no { width:28px; height:28px; background:#f0f9f4; border-radius:7px; display:flex; align-items:center; justify-content:center; font-size:0.75rem; font-weight:700; color:#1a5c38; }
        .msg-text { font-size:0.78rem; color:#666; max-width:260px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .skeleton { background:linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%); background-size:200% 100%; animation:shimmer 1.2s infinite; border-radius:6px; height:16px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        .enq-empty { text-align:center; padding:56px 20px; color:#aaa; }
        .enq-empty i { font-size:2.5rem; display:block; margin-bottom:10px; }
        .pagination-row { display:flex; align-items:center; justify-content:space-between; padding:14px 16px; border-top:1px solid #f0f4f0; flex-wrap:wrap; gap:10px; }
        .pagination-info { font-size:0.78rem; color:#6b7c6b; }
        .pagination-info b { color:#1a2e20; }
        .pagination-btns { display:flex; align-items:center; gap:4px; }
        .pg-btn { min-width:32px; height:32px; border-radius:7px; border:1.5px solid #e4ede8; background:#fff; font-size:0.82rem; font-weight:600; color:#555; cursor:pointer; display:flex; align-items:center; justify-content:center; padding:0 8px; transition:all 0.15s; }
        .pg-btn:hover:not(:disabled) { border-color:#1a5c38; color:#1a5c38; background:#f0f9f4; }
        .pg-btn.active { background:#1a5c38; border-color:#1a5c38; color:#fff; }
        .pg-btn:disabled { opacity:0.35; cursor:not-allowed; }
        .pg-dots { font-size:0.82rem; color:#aaa; padding:0 4px; }
        .toast { position:fixed; bottom:28px; right:28px; padding:12px 18px; border-radius:10px; font-size:0.83rem; font-weight:600; color:#fff; z-index:9999; display:flex; align-items:center; gap:8px; box-shadow:0 8px 24px rgba(0,0,0,0.15); }
        .toast.success { background:#1a5c38; }
        .toast.error { background:#dc2626; }
        @media(max-width:640px) { .enq-stats { grid-template-columns:1fr 1fr; } }
      `}</style>

      <div className="enq-page">
        <div className="enq-stats">
          {[
            { label: "Total Enquiries", val: totalCount, icon: "ph-envelope", bg: "#e8f5ee", color: "#1a5c38" },
            { label: "Resolved", val: resolvedCount, icon: "ph-check-circle", bg: "#e8f5ee", color: "#1a5c38" },
            { label: "Pending", val: pendingCount, icon: "ph-pause-circle", bg: "#fef2f2", color: "#dc2626" },
          ].map(s => (
            <div className="enq-stat" key={s.label}>
              <div className="enq-stat-icon" style={{ background: s.bg, color: s.color }}>
                <i className={`ph ${s.icon}`} />
              </div>
              <div>
                <div className="enq-stat-val">{s.val}</div>
                <div className="enq-stat-lbl">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="enq-filters">
          <div className="filter-search">
            <i className="ph ph-magnifying-glass" />
            <input placeholder="Search by name, email, message…" value={search} onChange={e => { setSearch(e.target.value.replace(/^\s+/, '')); setPage(1); }} />
          </div>
          <select className="filter-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
            <option value="All">All Status</option>
            <option value="Resolved">Resolved</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        <div className="enq-table-wrap">
          <div style={{ overflowX: "auto" }}>
            <table className="enq-table">
              <thead>
                <tr>
                  <th>Sr No</th>
                  <th>Name</th>
                  <th>Email/Phone No</th>
                  <th>Message</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td><div className="skeleton" style={{ width: 28, height: 28, borderRadius: 7 }} /></td>
                    <td><div className="skeleton" style={{ width: "70%" }} /></td>
                    <td><div className="skeleton" style={{ width: "80%" }} /></td>
                    <td><div className="skeleton" style={{ width: "90%" }} /></td>
                    <td><div className="skeleton" style={{ width: 80 }} /></td>
                    <td><div className="skeleton" style={{ width: 90 }} /></td>
                  </tr>
                )) : paginated.length === 0 ? (
                  <tr><td colSpan={6}><div className="enq-empty"><i className="ph ph-envelope" /><p>No enquiries found.</p></div></td></tr>
                ) : paginated.map((row, i) => (
                  <tr key={row.EnquiryKeyID ?? row.EnquiryID ?? i}>
                    <td><div className="sr-no">{(safePage - 1) * PAGE_SIZE + i + 1}</div></td>
                    <td style={{ fontWeight: 600, color: "#1a2e20" }}>{[row.FirstName, row.LastName].filter(Boolean).join(" ") || "—"}</td>
                    <td>
                      <div className="contact-cell">
                        <div className="c-email">{row.Email ?? "—"}</div>
                        <div className="c-phone">{row.MobileNo ?? row.MobileNumber ?? "—"}</div>
                      </div>
                    </td>
                    <td><div className="msg-text">{row.EnquiryMessage ?? "—"}</div></td>
                    <td style={{ fontSize: "0.78rem", color: "#888" }}>{formatDate(row.CreatedOn)}</td>
                    <td>
                      <div className={`toggle-wrap ${statusLoadingId === row.EnquiryKeyID ? "loading" : ""}`}>
                        <label className="toggle">
                          <input type="checkbox" checked={row.Status === 1} onChange={() => toggleStatus(row)} />
                          <span className="toggle-slider" />
                        </label>
                        <span className={`toggle-lbl ${row.Status === 1 ? "active" : "inactive"}`}>
                          {row.Status === 1 ? "Pending" : "Resolved"}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!loading && filtered.length > 0 && (
            <div className="pagination-row">
              <div className="pagination-info">Showing <b>{(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)}</b> of <b>{filtered.length}</b> enquiries</div>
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
        {toast && <div className={`toast ${toast.type}`}><i className={`ph ${toast.type === "success" ? "ph-check-circle" : "ph-warning-circle"}`} />{toast.msg}</div>}
      </div>
    </>
  );
}