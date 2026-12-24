"use client";
import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { UsersListApi } from "@/services/Users/usersService";

const PAGE_SIZE = 10;

export default function UsersPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchList = useCallback(async (keyword = "") => {
    setLoading(true);
    const { data, error } = await UsersListApi({
      pageNo: 0,
      pageSize: 1000,
      searchKeyword: keyword,
    });
    if (data) {
      const list = Array.isArray(data.responseData?.data)
        ? data.responseData.data
        : Array.isArray(data.data)
          ? data.data
          : Array.isArray(data)
            ? data
            : [];
      setRows(list);
      setTotalCount(data.totalCount ?? list.length ?? 0);
    } else {
      showToast(error || "Failed to load users.", "error");
      setRows([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchList("");
  }, [fetchList]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      fetchList(search);
    }, 400);
    return () => clearTimeout(t);
  }, [search, fetchList]);

  const getFullName = (row) => {
    const name = `${row.firstName ?? ""} ${row.lastName ?? ""}`.trim();
    return name || "—";
  };

  const getEmail = (row) => row.email || "—";
  const getPhone = (row) => row.phoneNo || "—";
  const getBusiness = (row) => row.businessName || "—";
  const getLocation = (row) =>
    [row.city, row.country].filter(Boolean).join(", ") || "—";
  const getKeyID = (row) => row.userKeyID;

  const formatDate = (iso) =>
    iso
      ? new Date(iso).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—";

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <>
      <Helmet>
        <title>Users | Agri Search Admin</title>
      </Helmet>
      <style>{`
        .usr-page { font-family:'Inter','Segoe UI',sans-serif; }
        .usr-stats { display:grid; grid-template-columns:repeat(1,1fr); gap:14px; margin-bottom:20px; max-width:260px; }
        .usr-stat { background:#fff; border:1px solid #e4ede8; border-radius:10px; padding:16px 18px; display:flex; align-items:center; gap:12px; }
        .usr-stat-icon { width:38px; height:38px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:1.1rem; flex-shrink:0; background:#e8f5ee; color:#1a5c38; }
        .usr-stat-val { font-size:1.4rem; font-weight:700; color:#1a2e20; line-height:1; }
        .usr-stat-lbl { font-size:0.73rem; color:#6b7c6b; margin-top:2px; }
        .usr-filters { display:flex; gap:10px; margin-bottom:18px; }
        .filter-search { display:flex; align-items:center; gap:8px; background:#fff; border:1.5px solid #dde5d9; border-radius:8px; padding:8px 12px; flex:1; max-width:360px; }
        .filter-search input { border:none; outline:none; font-size:0.85rem; color:#333; background:none; width:100%; }
        .filter-search i { color:#888; font-size:0.9rem; }
        .usr-table-wrap { background:#fff; border-radius:12px; border:1px solid #e4ede8; overflow:hidden; }
        .usr-table { width:100%; border-collapse:collapse; font-size:0.83rem; }
        .usr-table th { text-align:left; padding:11px 16px; font-size:0.71rem; font-weight:700; color:#6b7c6b; text-transform:uppercase; letter-spacing:0.5px; background:#f9fbf9; border-bottom:1px solid #e4ede8; }
        .usr-table td { padding:13px 16px; color:#333; border-bottom:1px solid #f0f4f0; vertical-align:top; }
        .usr-table tr:last-child td { border-bottom:none; }
        .usr-table tr:hover td { background:#fafcfa; }
        .sr-no { width:28px; height:28px; background:#f0f9f4; border-radius:7px; display:flex; align-items:center; justify-content:center; font-size:0.75rem; font-weight:700; color:#1a5c38; }
        .contact-cell .c-email { color:#2563eb; font-size:0.8rem; }
        .contact-cell .c-phone { font-size:0.75rem; color:#888; margin-top:2px; }
        .skeleton { background:linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%); background-size:200% 100%; animation:shimmer 1.2s infinite; border-radius:6px; height:16px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        .usr-empty { text-align:center; padding:56px 20px; color:#aaa; }
        .usr-empty i { font-size:2.5rem; display:block; margin-bottom:10px; }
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
      `}</style>

      <div className="usr-page">
        <div className="usr-stats">
          <div className="usr-stat">
            <div className="usr-stat-icon">
              <i className="ph ph-users" />
            </div>
            <div>
              <div className="usr-stat-val">{totalCount}</div>
              <div className="usr-stat-lbl">Total Customers</div>
            </div>
          </div>
        </div>

        <div className="usr-filters">
          <div className="filter-search">
            <i className="ph ph-magnifying-glass" />
            <input
              placeholder="Search by name, email, business…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value.replace(/^\s+/, ''));
                setPage(1);
              }}
            />
          </div>
        </div>

        <div className="usr-table-wrap">
          <div style={{ overflowX: "auto" }}>
            <table className="usr-table">
              <thead>
                <tr>
                  <th>Sr No</th>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Business</th>
                  <th>Location</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i}>
                      <td>
                        <div
                          className="skeleton"
                          style={{ width: 28, height: 28, borderRadius: 7 }}
                        />
                      </td>
                      <td>
                        <div className="skeleton" style={{ width: "70%" }} />
                      </td>
                      <td>
                        <div className="skeleton" style={{ width: "80%" }} />
                      </td>
                      <td>
                        <div className="skeleton" style={{ width: "70%" }} />
                      </td>
                      <td>
                        <div className="skeleton" style={{ width: "60%" }} />
                      </td>
                      <td>
                        <div className="skeleton" style={{ width: 80 }} />
                      </td>
                    </tr>
                  ))
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="usr-empty">
                        <i className="ph ph-users" />
                        <p>No customers found.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginated.map((row, i) => (
                    <tr key={getKeyID(row) ?? i}>
                      <td>
                        <div className="sr-no">
                          {(safePage - 1) * PAGE_SIZE + i + 1}
                        </div>
                      </td>
                      <td style={{ fontWeight: 600, color: "#1a2e20" }}>
                        {getFullName(row)}
                      </td>
                      <td>
                        <div className="contact-cell">
                          <div className="c-email">{getEmail(row)}</div>
                          <div className="c-phone">{getPhone(row)}</div>
                        </div>
                      </td>
                      <td>{getBusiness(row)}</td>
                      <td>{getLocation(row)}</td>
                      <td style={{ fontSize: "0.78rem", color: "#888" }}>
                        {formatDate(row.createdOn)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {!loading && rows.length > 0 && (
            <div className="pagination-row">
              <div className="pagination-info">
                Showing{" "}
                <b>
                  {(safePage - 1) * PAGE_SIZE + 1}–
                  {Math.min(safePage * PAGE_SIZE, rows.length)}
                </b>{" "}
                of <b>{rows.length}</b> customers
              </div>
              <div className="pagination-btns">
                <button
                  className="pg-btn"
                  onClick={() => setPage(safePage - 1)}
                  disabled={safePage <= 1}
                >
                  <i className="ph ph-caret-left" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (n) => {
                    if (
                      n === 1 ||
                      n === totalPages ||
                      (n >= safePage - 1 && n <= safePage + 1)
                    )
                      return (
                        <button
                          key={n}
                          className={`pg-btn ${n === safePage ? "active" : ""}`}
                          onClick={() => setPage(n)}
                        >
                          {n}
                        </button>
                      );
                    if (n === safePage - 2 || n === safePage + 2)
                      return (
                        <span key={n} className="pg-dots">
                          …
                        </span>
                      );
                    return null;
                  },
                )}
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
        {toast && (
          <div className={`toast ${toast.type}`}>
            <i
              className={`ph ${toast.type === "success" ? "ph-check-circle" : "ph-warning-circle"}`}
            />
            {toast.msg}
          </div>
        )}
      </div>
    </>
  );
}
