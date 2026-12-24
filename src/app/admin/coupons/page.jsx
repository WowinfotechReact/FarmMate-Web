"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { Helmet } from "react-helmet-async";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  CouponListApi,
  AddCouponApi,
  GetCouponModelApi,
  GenerateCouponApi,
  ChangeCouponStatusApi,
} from "@/services/Coupon/couponService";
import { GetUserLookuplistApi } from "@/services/Users/usersService";

const EMPTY = {
  couponKeyID: "",
  generatedCoupon: "",
  userKeyID: "",
  couponValidAmount: "",
  expiryDate: "",
};
const PAGE_SIZE = 5;

export default function CouponsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [modal, setModal] = useState(null);
  const [editKeyID, setEditKeyID] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [savingLoading, setSavingLoading] = useState(false);
  const [statusLoadingId, setStatusLoadingId] = useState(null);
  const [filterStatus, setFilterStatus] = useState("All");
  const [generating, setGenerating] = useState(false);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [selectedUserKeyIDs, setSelectedUserKeyIDs] = useState([]);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [customerDropdownOpen, setCustomerDropdownOpen] = useState(false);
  const customerDropdownRef = useRef(null);

  const showToast = (msg, type = "success") => {
    type === "success" ? toast.success(msg) : toast.error(msg);
  };

  // ── Fetch customer lookup list (for assigning coupons to a user) ──
  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    const { data, error } = await GetUserLookuplistApi();
    if (data) {
      const list = Array.isArray(data.responseData?.data) ? data.responseData.data
        : Array.isArray(data.responseData) ? data.responseData
        : Array.isArray(data.data) ? data.data
        : Array.isArray(data) ? data : [];
      setUsers(list);
    } else {
      showToast(error || "Failed to load customers.", "error");
    }
    setUsersLoading(false);
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // Close the customer dropdown panel on outside click
  useEffect(() => {
    if (!customerDropdownOpen) return;
    const onClickOutside = (e) => {
      if (customerDropdownRef.current && !customerDropdownRef.current.contains(e.target)) {
        setCustomerDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [customerDropdownOpen]);

  const getUserKey = (u) => u.userKeyID;
  const getUserName = (u) => {
    const phone = u.phoneNo || "—";
    const fullName = u.userFullName?.trim();
    return fullName ? `${phone} (${fullName})` : phone;
  };
  const getCustomerLabel = (userKeyID) => {
    if (!userKeyID) return "General";
    const u = users.find(x => getUserKey(x) === userKeyID);
    return u ? getUserName(u) : "—";
  };

  // "General" and specific customers are mutually exclusive selections
  const toggleSelectedUser = (uid) => {
    setSelectedUserKeyIDs(prev => {
      if (uid === "") return prev.includes("") ? [] : [""];
      const withoutGeneral = prev.filter(x => x !== "");
      return withoutGeneral.includes(uid)
        ? withoutGeneral.filter(x => x !== uid)
        : [...withoutGeneral, uid];
    });
  };

  const getCustomerDropdownLabel = () => {
    if (selectedUserKeyIDs.length === 0) return "Select customers…";
    if (selectedUserKeyIDs.includes("")) return "General (All Customers)";
    if (selectedUserKeyIDs.length === 1) return getCustomerLabel(selectedUserKeyIDs[0]);
    return `${selectedUserKeyIDs.length} customers selected`;
  };

  // ── Fetch list ──
  const fetchList = useCallback(async (keyword = "") => {
    setLoading(true);
    const { data, error } = await CouponListApi({ pageNo: 0, pageSize: 1000, searchKeyword: keyword });
    if (data) {
      const list = Array.isArray(data.responseData?.data) ? data.responseData.data
        : Array.isArray(data.responseData) ? data.responseData
        : Array.isArray(data.data) ? data.data
        : Array.isArray(data) ? data : [];
      setRows(list);
      setTotalCount(data.totalCount ?? list.length ?? 0);
    } else {
      showToast(error || "Failed to load coupons.", "error");
      setRows([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchList(""); }, [fetchList]);
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchList(search); }, 400);
    return () => clearTimeout(t);
  }, [search, fetchList]);

  // ── Change Status ──
  const toggleStatus = async (row) => {
    const keyID = row.CouponKeyID ?? row.couponKeyID;
    setStatusLoadingId(keyID);

    // Optimistic update
    setRows(prev => prev.map(r =>
      (r.CouponKeyID ?? r.couponKeyID) === keyID
        ? { ...r, Status: r.Status === 1 ? 0 : 1, status: r.status === 1 ? 0 : 1 }
        : r
    ));

    const { data, error } = await ChangeCouponStatusApi(keyID);
    if (data && (data.statusCode === 200 || data.statusCode === 201)) {
      showToast(data.message ?? "Status updated.");
    } else {
      showToast(data?.errorMessage ?? data?.message ?? error ?? "Failed to update status.", "error");
    }
    fetchList(search);
    setStatusLoadingId(null);
  };

  // ── Modal ──
  const openAdd = () => {
    setForm(EMPTY);
    setErrors({});
    setEditKeyID(null);
    setSelectedUserKeyIDs([]);
    setUserSearchTerm("");
    setCustomerDropdownOpen(false);
    setModal("form");
  };

  const openEdit = async (row) => {
    const keyID = row.CouponKeyID ?? row.couponKeyID;
    setEditKeyID(keyID);
    setErrors({});

    // Prefill from row data
    setForm({
      couponKeyID: row.CouponKeyID ?? row.couponKeyID ?? "",
      generatedCoupon: row.GeneratedCoupon ?? row.generatedCoupon ?? row.CouponCode ?? row.couponCode ?? "",
      userKeyID: row.UserKeyID ?? row.userKeyID ?? "",
      couponValidAmount: row.CouponValidAmount ?? row.couponValidAmount ?? "",
      expiryDate: (row.ExpiryDate ?? row.expiryDate)?.split("T")[0] ?? "",
    });
    setModal("form");

    // Fetch full data
    const { data } = await GetCouponModelApi(keyID);
    if (data) {
      const d = data?.responseData?.data ?? data?.responseData ?? data?.data ?? {};
      if (Object.keys(d).length > 0) {
        setForm({
          couponKeyID: d.CouponKeyID ?? d.couponKeyID ?? "",
          generatedCoupon: d.GeneratedCoupon ?? d.generatedCoupon ?? d.CouponCode ?? d.couponCode ?? "",
          userKeyID: d.UserKeyID ?? d.userKeyID ?? "",
          couponValidAmount: d.CouponValidAmount ?? d.couponValidAmount ?? "",
          expiryDate: (d.ExpiryDate ?? d.expiryDate)?.split("T")[0] ?? "",
        });
      }
    }
  };

  const closeModal = () => {
    setModal(null);
    setEditKeyID(null);
    setForm(EMPTY);
    setErrors({});
    setSelectedUserKeyIDs([]);
    setUserSearchTerm("");
    setCustomerDropdownOpen(false);
  };

  // ── Generate coupon code ──
  const handleGenerate = async () => {
    setGenerating(true);
    const { data } = await GenerateCouponApi();
    if (data) {
      const code = data.responseData?.data?.generatedCoupon
        ?? data.responseData?.generatedCoupon
        ?? data.responseData?.couponCode
        ?? data.generatedCoupon ?? "";
      if (code) {
        setForm(f => ({ ...f, generatedCoupon: code }));
        setErrors(p => ({ ...p, generatedCoupon: "" }));
      } else {
        showToast("Failed to extract coupon code.", "error");
      }
    } else {
      showToast("Failed to generate coupon code.", "error");
    }
    setGenerating(false);
  };

  // ── Validate ──
  const validate = () => {
    const e = {};
    if (!form.generatedCoupon.trim()) e.generatedCoupon = "Coupon code is required.";
    if (!form.couponValidAmount || isNaN(Number(form.couponValidAmount)) || Number(form.couponValidAmount) <= 0)
      e.couponValidAmount = "Valid amount must be a positive number.";
    else if (!/^\d{1,6}(\.\d{1,2})?$/.test(form.couponValidAmount.toString().trim()))
      e.couponValidAmount = "Valid amount must be at most 6 digits.";
    if (!form.expiryDate) e.expiryDate = "Expiry date is required.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Save ──
  const handleSave = async () => {
    if (!validate()) return;
    setSavingLoading(true);

    // Editing an existing coupon record always targets its single assigned user.
    // Adding a new coupon can fan out to every customer picked in the dropdown
    // (or a single "General" record when "General" is picked, or none are picked).
    const targetUserKeyIDs = editKeyID
      ? [form.userKeyID.trim() || null]
      : selectedUserKeyIDs.length > 0
        ? selectedUserKeyIDs.map(v => v || null)
        : [null];

    let successCount = 0;
    let lastMessage = "";
    let lastFailed = false;

    for (const userKeyID of targetUserKeyIDs) {
      const { data, error } = await AddCouponApi({
        couponKeyID: editKeyID ?? "",
        generatedCoupon: form.generatedCoupon.trim(),
        userKeyID,
        couponValidAmount: Number(form.couponValidAmount),
        expiryDate: form.expiryDate,
      });
      if (data && (data.statusCode === 200 || data.statusCode === 201)) {
        successCount++;
        lastMessage = data.message ?? data.Message ?? "";
      } else {
        lastFailed = true;
        lastMessage = data?.errorMessage ?? data?.message ?? error ?? "Failed to save coupon.";
      }
    }

    if (successCount > 0) {
      const msg = editKeyID
        ? (lastMessage || "Coupon updated successfully.")
        : successCount > 1
          ? `Coupon added for ${successCount} customer${successCount > 1 ? "s" : ""}.`
          : (lastMessage || "Coupon added successfully.");
      showToast(msg);
      closeModal();
      if (!editKeyID) setPage(1);
      fetchList(search);
    }
    if (lastFailed) {
      showToast(lastMessage || "Failed to save coupon.", "error");
    }

    setSavingLoading(false);
  };

  const isFormValid =
    form.generatedCoupon.trim().length > 0 &&
    /^\d{1,6}(\.\d{1,2})?$/.test(form.couponValidAmount.toString().trim()) && Number(form.couponValidAmount) > 0 &&
    !!form.expiryDate;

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

  const fmt = (val) => val ? new Date(val).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

  return (
    <div className="pu-page">
      <Helmet>
        <title>Coupons | Agri Search Admin</title>
      </Helmet>
      {/* ── Stats ── */}
      <div className="pu-stats">
        {[
          { label: "Total Coupons", val: totalCount, icon: "ph-ticket", bg: "#e8f5ee", color: "#1a5c38" },
          { label: "Active", val: activeCount, icon: "ph-check-circle", bg: "#eff6ff", color: "#2563eb" },
          { label: "Inactive", val: inactiveCount, icon: "ph-pause-circle", bg: "#fef2f2", color: "#dc2626" },
        ].map(s => (
          <div
            className="pu-stat"
            key={s.label}
            onClick={() => {
              if (s.label === "Total Coupons") setFilterStatus("All");
              else if (s.label === "Active") setFilterStatus("Active");
              else if (s.label === "Inactive") setFilterStatus("Inactive");
              setPage(1);
            }}
            style={{ cursor: "pointer", outline: filterStatus === (s.label === "Total Coupons" ? "All" : s.label) ? "2px solid #1a5c38" : "none", outlineOffset: "-1px" }}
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
          <input placeholder="Search coupons…" value={search} onChange={e => { setSearch(e.target.value.replace(/^\s+/, '')); setPage(1); }} />
        </div>
        <select className="filter-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
        <button className="btn-add" onClick={openAdd}><i className="ph ph-plus" /> Add Coupon</button>
      </div>

      {/* ── Table ── */}
      <div className="pu-table-wrap">
        <div style={{ overflowX: "auto" }}>
          <table className="pu-table">
            <thead>
              <tr>
                <th>Sr No</th>
                <th>Coupon Code</th>
                <th>Customer</th>
                <th>Valid Amount</th>
                <th>Expiry Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td><div className="skeleton" style={{ width: 28, height: 28, borderRadius: 7 }} /></td>
                  <td><div className="skeleton" style={{ width: "40%" }} /></td>
                  <td><div className="skeleton" style={{ width: "50%" }} /></td>
                  <td><div className="skeleton" style={{ width: "30%" }} /></td>
                  <td><div className="skeleton" style={{ width: "35%" }} /></td>
                  <td><div className="skeleton" style={{ width: 80 }} /></td>
                  <td><div className="skeleton" style={{ width: 60 }} /></td>
                </tr>
              )) : paginated.length === 0 ? (
                <tr><td colSpan={7}><div className="pu-empty"><i className="ph ph-ticket" /><p>No coupons found. Add your first coupon.</p></div></td></tr>
              ) : paginated.map((row, i) => {
                const keyID = row.CouponKeyID ?? row.couponKeyID;
                const code = row.GeneratedCoupon ?? row.generatedCoupon ?? row.CouponCode ?? row.couponCode ?? "—";
                const userKeyID = row.UserKeyID ?? row.userKeyID ?? null;
                const amount = row.CouponValidAmount ?? row.couponValidAmount ?? 0;
                const expiry = row.ExpiryDate ?? row.expiryDate;
                const status = row.Status ?? row.status ?? 1;

                return (
                  <tr key={keyID ?? i}>
                    <td><div className="sr-no">{(safePage - 1) * PAGE_SIZE + i + 1}</div></td>
                    <td><span className="coupon-badge">{code}</span></td>
                    <td>{getCustomerLabel(userKeyID)}</td>
                    <td><span className="amount-badge">₹{Number(amount).toLocaleString("en-IN")}</span></td>
                    <td>{fmt(expiry)}</td>
                    <td>
                      <div className={`toggle-wrap ${statusLoadingId === keyID ? "loading" : ""}`}>
                        <label className="toggle">
                          <input type="checkbox" checked={status === 1} onChange={() => toggleStatus(row)} />
                          <span className="toggle-slider" />
                        </label>
                        <span className={`toggle-lbl ${status === 1 ? "active" : "inactive"}`}>
                          {status === 1 ? "Active" : "Inactive"}
                        </span>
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
              Showing <b>{(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)}</b> of <b>{filtered.length}</b> coupons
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
              <h3>{editKeyID ? "Edit Coupon" : "Add Coupon"}</h3>
              <button className="modal-close" onClick={closeModal}><i className="ph ph-x" /></button>
            </div>
            <div className="modal-body">
              {/* Coupon Code */}
              <div className="form-group">
                <label>Coupon Code <span className="req-star">*</span></label>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    className={`form-control${errors.generatedCoupon ? " error" : ""}`}
                    placeholder="e.g. AGRI-845621"
                    value={form.generatedCoupon}
                    onChange={e => {
                      const v = e.target.value.replace(/^\s+/, '').toUpperCase();
                      setForm(f => ({ ...f, generatedCoupon: v }));
                      setErrors(p => ({ ...p, generatedCoupon: "" }));
                    }}
                    onKeyDown={e => { if (e.key === " " && form.generatedCoupon.length === 0) e.preventDefault(); }}
                    autoFocus
                    style={{ flex: 1 }}
                  />
                  <button
                    type="button"
                    className="btn-generate"
                    onClick={handleGenerate}
                    disabled={generating}
                  >
                    {generating ? "…" : <><i className="ph ph-magic-wand" /> Generate</>}
                  </button>
                </div>
                {errors.generatedCoupon && <div className="error-msg">{errors.generatedCoupon}</div>}
              </div>

              {/* Assign to Customer */}
              {editKeyID ? (
                <div className="form-group">
                  <label>Assign to Customer</label>
                  <select
                    className="form-control"
                    value={form.userKeyID}
                    onChange={e => setForm(f => ({ ...f, userKeyID: e.target.value }))}
                    disabled={usersLoading}
                  >
                    <option value="">General (All Customers)</option>
                    {users.map(u => (
                      <option key={getUserKey(u)} value={getUserKey(u)}>{getUserName(u)}</option>
                    ))}
                  </select>
                  <div className="form-hint">Leave as General to make this coupon available to all customers.</div>
                </div>
              ) : (
                <div className="form-group">
                  <label>Assign to Customers</label>
                  <div className="customer-dropdown-wrap" ref={customerDropdownRef}>
                    <button
                      type="button"
                      className="form-control customer-dropdown-trigger"
                      onClick={() => setCustomerDropdownOpen(o => !o)}
                      disabled={usersLoading}
                    >
                      <span>{usersLoading ? "Loading customers…" : getCustomerDropdownLabel()}</span>
                      <i className={`ph ph-caret-${customerDropdownOpen ? "up" : "down"}`} />
                    </button>
                    {customerDropdownOpen && (
                      <div className="customer-dropdown-panel">
                        <input
                          className="form-control"
                          placeholder="Search customers…"
                          value={userSearchTerm}
                          onChange={e => setUserSearchTerm(e.target.value.replace(/^\s+/, ''))}
                          autoFocus
                        />
                        <div className="user-check-list">
                          <label className="user-check-row">
                            <input
                              type="checkbox"
                              checked={selectedUserKeyIDs.includes("")}
                              onChange={() => toggleSelectedUser("")}
                            />
                            General (All Customers)
                          </label>
                          {users.length === 0 ? (
                            <div className="user-list-empty">No customers found.</div>
                          ) : (
                            users
                              .filter(u => getUserName(u).toLowerCase().includes(userSearchTerm.toLowerCase()))
                              .map(u => {
                                const uid = getUserKey(u);
                                return (
                                  <label className="user-check-row" key={uid}>
                                    <input
                                      type="checkbox"
                                      checked={selectedUserKeyIDs.includes(uid)}
                                      onChange={() => toggleSelectedUser(uid)}
                                    />
                                    {getUserName(u)}
                                  </label>
                                );
                              })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="form-hint">
                    Pick one or more customers, or "General" to make this coupon available to all customers.
                  </div>
                </div>
              )}

              {/* Valid Amount */}
              <div className="form-group">
                <label>Valid Amount (₹) <span className="req-star">*</span></label>
                <input
                  className={`form-control${errors.couponValidAmount ? " error" : ""}`}
                  type="text"
                  inputMode="decimal"
                  placeholder="e.g. 250"
                  value={form.couponValidAmount}
                  onChange={e => {
                    let val = e.target.value.replace(/[^0-9.]/g, "");
                    const firstDot = val.indexOf(".");
                    if (firstDot !== -1) val = val.slice(0, firstDot + 1) + val.slice(firstDot + 1).replace(/\./g, "");
                    let [intPart, decPart] = val.split(".");
                    if (intPart.length > 6) intPart = intPart.slice(0, 6);
                    if (decPart !== undefined) decPart = decPart.slice(0, 2);
                    val = decPart !== undefined ? `${intPart}.${decPart}` : intPart;
                    setForm(f => ({ ...f, couponValidAmount: val }));
                    setErrors(p => ({ ...p, couponValidAmount: "" }));
                  }}
                />
                {errors.couponValidAmount && <div className="error-msg">{errors.couponValidAmount}</div>}
                <div className="form-hint">Minimum order amount for this coupon to apply</div>
              </div>

              {/* Expiry Date */}
              <div className="form-group">
                <label>Expiry Date <span className="req-star">*</span></label>
                <input
                  className={`form-control${errors.expiryDate ? " error" : ""}`}
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={form.expiryDate}
                  onChange={e => {
                    setForm(f => ({ ...f, expiryDate: e.target.value }));
                    setErrors(p => ({ ...p, expiryDate: "" }));
                  }}
                />
                {errors.expiryDate && <div className="error-msg">{errors.expiryDate}</div>}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModal} disabled={savingLoading}>Cancel</button>
              <button className="btn-save" onClick={handleSave} disabled={savingLoading || !isFormValid}>
                {savingLoading ? <><span className="spin" /> Saving…</> : (editKeyID ? "Save Changes" : "Add Coupon")}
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
        .coupon-badge{display:inline-flex;align-items:center;justify-content:center;min-width:40px;height:28px;background:#f0f9f4;border:1px solid #c3e6d0;border-radius:7px;font-size:0.7rem;font-weight:700;color:#1a5c38;padding:0 10px;font-family:monospace;letter-spacing:0.5px;}
        .amount-badge{display:inline-flex;align-items:center;justify-content:center;height:28px;background:#f8faf8;border-radius:7px;font-size:0.82rem;font-weight:600;color:#1a2e20;padding:0 10px;}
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
        .modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,0.45);z-index:1000;display:flex;align-items:flex-start;justify-content:center;padding:20px;overflow-y:auto;}
        .modal-box{background:#fff;border-radius:14px;width:100%;max-width:420px;box-shadow:0 24px 64px rgba(0,0,0,0.2);animation:modalIn 0.18s ease;overflow:visible;}
        @keyframes modalIn{from{opacity:0;transform:translateY(14px) scale(0.98)}to{opacity:1;transform:translateY(0) scale(1)}}
        .modal-header{padding:18px 22px 14px;border-bottom:1px solid #e4ede8;display:flex;align-items:center;justify-content:space-between;}
        .modal-header h3{font-size:1rem;font-weight:700;color:#1a2e20;margin:0;}
        .modal-close{width:30px;height:30px;border:none;background:#f3f7f3;border-radius:7px;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#555;}
        .modal-body{padding:20px 22px;display:flex;flex-direction:column;gap:12px;}
        .modal-footer{padding:14px 22px;border-top:1px solid #e4ede8;display:flex;justify-content:flex-end;gap:10px;}
        .form-group{display:flex;flex-direction:column;gap:4px;}
        .form-group label{display:block;font-size:0.78rem;font-weight:600;color:#333;margin-bottom:2px;}
        .form-group label .req-star{color:#e53e3e;}
        .form-control{width:100%;border:1.5px solid #dde5d9;border-radius:8px;padding:9px 12px;font-size:0.85rem;color:#333;outline:none;transition:border-color 0.2s,box-shadow 0.2s;font-family:inherit;}
        .form-control:focus{border-color:#1a5c38;box-shadow:0 0 0 3px rgba(26,92,56,0.1);}
        .form-control.error{border-color:#dc2626;}
        .error-msg{font-size:0.73rem;color:#dc2626;margin-top:2px;}
        .form-hint{font-size:0.7rem;color:#888;margin-top:1px;}
        .customer-dropdown-wrap{position:relative;}
        .customer-dropdown-trigger{display:flex;align-items:center;justify-content:space-between;cursor:pointer;background:#fff;text-align:left;font-family:inherit;color:#333;width:100%;}
        .customer-dropdown-trigger:disabled{opacity:0.7;cursor:not-allowed;}
        .customer-dropdown-trigger i{color:#888;font-size:0.85rem;flex-shrink:0;margin-left:8px;}
        .customer-dropdown-panel{position:absolute;top:calc(100% + 4px);left:0;right:0;background:#fff;border:1.5px solid #dde5d9;border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,0.15);z-index:30;padding:8px;display:flex;flex-direction:column;gap:6px;}
        .user-check-list{max-height:180px;overflow-y:auto;display:flex;flex-direction:column;gap:2px;}
        .user-check-row{display:flex;align-items:center;gap:8px;padding:7px 8px;font-size:0.82rem;color:#333;border-radius:6px;cursor:pointer;}
        .user-check-row:hover{background:#f9fbf9;}
        .user-check-row input{accent-color:#1a5c38;width:15px;height:15px;flex-shrink:0;}
        .user-list-empty{padding:10px 8px;font-size:0.8rem;color:#888;text-align:center;}
        .btn-cancel{padding:9px 18px;border:1.5px solid #dde5d9;border-radius:8px;background:#fff;font-size:0.85rem;font-weight:600;color:#555;cursor:pointer;}
        .btn-save{padding:9px 20px;border:none;border-radius:8px;background:#1a5c38;color:#fff;font-size:0.85rem;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:7px;}
        .btn-save:hover{background:#14472b;}
        .btn-save:disabled,.btn-cancel:disabled{opacity:0.7;cursor:not-allowed;}
        .btn-generate{padding:9px 14px;background:#1a5c38;color:#fff;border:none;border-radius:8px;font-size:0.78rem;font-weight:600;cursor:pointer;white-space:nowrap;display:flex;align-items:center;gap:5px;}
        .btn-generate:hover{background:#14472b;}
        .btn-generate:disabled{opacity:0.6;cursor:not-allowed;}
        .spin{width:14px;height:14px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:sp 0.7s linear infinite;}
        @keyframes sp{to{transform:rotate(360deg)}}
        @media(max-width:640px){.pu-stats{grid-template-columns:1fr 1fr;}}
      `}</style>
    </div>
  );
}