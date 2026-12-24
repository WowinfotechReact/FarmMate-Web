"use client";
import { Helmet } from "react-helmet-async";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  OrderListApi,
  UpdateOrderStatusApi,
} from "@/services/Order/orderService";

const PAGE_SIZE = 5;

const ORDER_STATUS_OPTIONS = [
  { value: 1, label: "Order Placed" },
  { value: 2, label: "Confirmed" },
  { value: 3, label: "Processing" },
  { value: 4, label: "Packed" },
  { value: 5, label: "Shipped" },
  { value: 6, label: "Out For Delivery" },
  { value: 7, label: "Delivered" },
  { value: 8, label: "Cancelled" },
  { value: 9, label: "Returned" },
  { value: 10, label: "Refunded" },
];

export default function OrdersPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  //   const [selectedOrderStatus, setSelectedOrderStatus] = useState("1");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [toast, setToast] = useState(null);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  //   const [savingLoading, setSavingLoading] = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchList = useCallback(async (keyword = "") => {
    setLoading(true);

    try {
      const { data, error } = await OrderListApi({
        pageNo: 0,
        pageSize: 10,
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
        showToast(error || "Failed to load orders.", "error");
        setRows([]);
      }
    } catch (err) {
      showToast("Something went wrong while loading orders.", "error");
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

  const closeModal = () => {
    setModal(null);
    setSelectedRow(null);
  };

  const openOrderItemsModal = (row) => {
    setSelectedRow(row);
    setModal("items");
  };

  const getFullName = (row) => {
    const firstName = row.FirstName ?? "";
    const lastName = row.LastName ?? "";
    const fullName = `${firstName} ${lastName}`.trim();

    return fullName || "—";
  };

  const getStatusText = (row) => {
    if (row.OrderStatusText) return row.OrderStatusText;

    return (
      ORDER_STATUS_OPTIONS.find(
        (item) => Number(item.value) === Number(row.OrderStatus),
      )?.label ?? "—"
    );
  };

  const getStatusClass = (status) => {
    switch (Number(status)) {
      case 1:
        return "placed";
      case 2:
        return "confirmed";
      case 3:
        return "shipped";
      case 4:
        return "delivered";
      case 5:
        return "cancelled";
      default:
        return "default";
    }
  };

  const formatAmount = (amount) => {
    const value = Number(amount ?? 0);

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatNumber = (amount) => {
    const value = Number(amount ?? 0);

    return new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 2,
    }).format(value);
  };

  const getPhone = (row) => row.PhoneNo ?? row.phoneNo ?? "—";

  const getAddress = (row) => row.OrderAddress ?? row.orderAddress ?? "—";

const getOrderIdDisplay = (row) => {
  const id = row.OrderID ?? row.orderID;

  return id != null ? `AGRI-${String(id).padStart(4, "0")}` : "—";
};

  const formatDate = (date) => {
    if (!date) return "—";

    const d = new Date(date);

    if (Number.isNaN(d.getTime())) return "—";

    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getPlacedCount = () =>
    rows.filter((row) => Number(row.OrderStatus) === 1).length;

  const getDeliveredCount = () =>
    rows.filter((row) => Number(row.OrderStatus) === 4).length;

  const getTotalAmount = () =>
    rows.reduce((sum, row) => sum + Number(row.FinalAmount ?? 0), 0);

  const filtered = useMemo(() => {
    if (!Array.isArray(rows)) return [];

    if (filterStatus === "All") return rows;

    return rows.filter(
      (row) => Number(row.OrderStatus) === Number(filterStatus),
    );
  }, [rows, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const handleUpdateStatus = async () => {
    if (!selectedRow?.OrderKeyID) {
      showToast("Order key is missing.", "error");
      return;
    }

    setSavingLoading(true);

    try {
      const newStatus = Number(selectedOrderStatus);

      const { data, error } = await UpdateOrderStatusApi({
        orderKeyID: selectedRow.OrderKeyID,
        orderStatus: newStatus,
      });

      if (data) {
        const newStatusText =
          ORDER_STATUS_OPTIONS.find((item) => item.value === newStatus)
            ?.label ?? "Updated";

        setRows((prev) =>
          prev.map((row) =>
            row.OrderKeyID === selectedRow.OrderKeyID
              ? {
                  ...row,
                  OrderStatus: newStatus,
                  OrderStatusText: newStatusText,
                }
              : row,
          ),
        );

        showToast("Order status updated successfully.");
        closeModal();
      } else {
        showToast(error || "Failed to update order status.", "error");
      }
    } catch (err) {
      showToast("Something went wrong while updating status.", "error");
    }

    setSavingLoading(false);
  };

  return (
    <>
      <Helmet>
        <title>Orders | Agri Search Admin</title>
      </Helmet>
      <style>{`
        .ord-page { font-family:'Inter','Segoe UI',sans-serif; }
        .progress-wrap { display:none !important; }

        .ord-stats {
          display:grid;
          grid-template-columns:repeat(4,1fr);
          gap:14px;
          margin-bottom:20px;
        }

        .ord-stat {
          background:#fff;
          border:1px solid #e4ede8;
          border-radius:10px;
          padding:16px 18px;
          display:flex;
          align-items:center;
          gap:12px;
        }

        .ord-stat-icon {
          width:38px;
          height:38px;
          border-radius:9px;
          display:flex;
          align-items:center;
          justify-content:center;
          font-size:1.1rem;
          flex-shrink:0;
        }

        .ord-stat-val {
          font-size:1.35rem;
          font-weight:700;
          color:#1a2e20;
          line-height:1;
        }

        .ord-stat-lbl {
          font-size:0.73rem;
          color:#6b7c6b;
          margin-top:2px;
        }

        .ord-filters {
          display:flex;
          gap:10px;
          margin-bottom:18px;
          flex-wrap:wrap;
        }

        .filter-search {
          display:flex;
          align-items:center;
          gap:8px;
          background:#fff;
          border:1.5px solid #dde5d9;
          border-radius:8px;
          padding:8px 12px;
          flex:1;
          min-width:180px;
        }

        .filter-search input {
          border:none;
          outline:none;
          font-size:0.85rem;
          color:#333;
          background:none;
          width:100%;
        }

        .filter-search input::placeholder { color:#aaa; }

        .filter-search i {
          color:#888;
          font-size:0.9rem;
          flex-shrink:0;
        }

        .filter-select {
          border:1.5px solid #dde5d9;
          border-radius:8px;
          padding:8px 14px;
          font-size:0.85rem;
          color:#333;
          background:#fff;
          outline:none;
          cursor:pointer;
        }

        .ord-table-wrap {
          background:#fff;
          border-radius:12px;
          border:1px solid #e4ede8;
          overflow:hidden;
        }

        .ord-table {
          width:100%;
          border-collapse:collapse;
          font-size:0.83rem;
        }

        .ord-table th {
          text-align:left;
          padding:11px 16px;
          font-size:0.71rem;
          font-weight:700;
          color:#6b7c6b;
          text-transform:uppercase;
          letter-spacing:0.5px;
          background:#f9fbf9;
          border-bottom:1px solid #e4ede8;
        }

        .ord-table td {
          padding:13px 16px;
          color:#333;
          border-bottom:1px solid #f0f4f0;
          vertical-align:middle;
        }

        .ord-table tr:last-child td { border-bottom:none; }
        .ord-table tr:hover td { background:#fafcfa; }

        .ord-table th:nth-child(1),
        .ord-table td:nth-child(1) {
          width:52px;
        }

        .sr-no {
          width:28px;
          height:28px;
          background:#f0f9f4;
          border-radius:7px;
          display:flex;
          align-items:center;
          justify-content:center;
          font-size:0.75rem;
          font-weight:700;
          color:#1a5c38;
        }

        .customer-cell .c-name {
          font-weight:600;
          color:#1a2e20;
        }

        .contact-cell .c-email {
          color:#1a2e20;
        }

        .contact-cell .c-phone {
          font-size:0.75rem;
          color:#888;
          margin-top:2px;
        }

        .amount-text {
          font-weight:700;
          color:#1a5c38;
          white-space:nowrap;
        }

        .status-badge {
          display:inline-flex;
          align-items:center;
          justify-content:center;
          padding:5px 10px;
          border-radius:999px;
          font-size:0.73rem;
          font-weight:700;
          white-space:nowrap;
        }

        .status-badge.placed {
          color:#92400e;
          background:#fef3c7;
        }

        .status-badge.confirmed {
          color:#1d4ed8;
          background:#dbeafe;
        }

        .status-badge.shipped {
          color:#6d28d9;
          background:#ede9fe;
        }

        .status-badge.delivered {
          color:#166534;
          background:#dcfce7;
        }

        .status-badge.cancelled {
          color:#b91c1c;
          background:#fee2e2;
        }

        .status-badge.default {
          color:#555;
          background:#f3f4f6;
        }

        .action-btns {
          display:flex;
          gap:6px;
        }

        .act-btn {
          width:30px;
          height:30px;
          border-radius:7px;
          border:1.5px solid #e4ede8;
          background:#fff;
          display:flex;
          align-items:center;
          justify-content:center;
          cursor:pointer;
          font-size:0.9rem;
          transition:all 0.15s;
        }

        .act-btn.update {
          color:#1a5c38;
        }

        .act-btn:hover {
          border-color:currentColor;
          background:#f9f9f9;
        }

        .skeleton-row td {
          padding:13px 16px;
        }

        .skeleton {
          background:linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%);
          background-size:200% 100%;
          animation:shimmer 1.2s infinite;
          border-radius:6px;
          height:16px;
        }

        @keyframes shimmer {
          0% { background-position:200% 0; }
          100% { background-position:-200% 0; }
        }

        .ord-empty {
          text-align:center;
          padding:56px 20px;
          color:#aaa;
        }

        .ord-empty i {
          font-size:2.5rem;
          display:block;
          margin-bottom:10px;
        }

        .ord-empty p {
          font-size:0.85rem;
        }

        .pagination-row {
          display:flex;
          align-items:center;
          justify-content:space-between;
          padding:14px 16px;
          border-top:1px solid #f0f4f0;
          background:#fff;
          flex-wrap:wrap;
          gap:10px;
        }

        .pagination-info {
          font-size:0.78rem;
          color:#6b7c6b;
        }

        .pagination-info b {
          color:#1a2e20;
        }

        .pagination-btns {
          display:flex;
          align-items:center;
          gap:4px;
        }

        .pg-btn {
          min-width:32px;
          height:32px;
          border-radius:7px;
          border:1.5px solid #e4ede8;
          background:#fff;
          font-size:0.82rem;
          font-weight:600;
          color:#555;
          cursor:pointer;
          display:flex;
          align-items:center;
          justify-content:center;
          padding:0 8px;
          transition:all 0.15s;
        }

        .pg-btn:hover:not(:disabled) {
          border-color:#1a5c38;
          color:#1a5c38;
          background:#f0f9f4;
        }

        .pg-btn.active {
          background:#1a5c38;
          border-color:#1a5c38;
          color:#fff;
        }

        .pg-btn:disabled {
          opacity:0.35;
          cursor:not-allowed;
        }

        .pg-dots {
          font-size:0.82rem;
          color:#aaa;
          padding:0 4px;
          display:flex;
          align-items:center;
        }

        .modal-backdrop {
          position:fixed;
          inset:0;
          background:rgba(0,0,0,0.45);
          z-index:1000;
          display:flex;
          align-items:center;
          justify-content:center;
          padding:20px;
        }

        .modal-box {
          background:#fff;
          border-radius:14px;
          width:100%;
          max-width:460px;
          max-height:90vh;
          overflow-y:auto;
          box-shadow:0 24px 64px rgba(0,0,0,0.2);
          animation:modalIn 0.18s ease;
        }

        @keyframes modalIn {
          from { opacity:0; transform:translateY(14px) scale(0.98); }
          to { opacity:1; transform:translateY(0) scale(1); }
        }

        .modal-header {
          padding:18px 22px 14px;
          border-bottom:1px solid #e4ede8;
          display:flex;
          align-items:center;
          justify-content:space-between;
          position:sticky;
          top:0;
          background:#fff;
          z-index:1;
        }

        .modal-header h3 {
          font-size:1rem;
          font-weight:700;
          color:#1a2e20;
          margin:0;
        }

        .modal-close {
          width:30px;
          height:30px;
          border:none;
          background:#f3f7f3;
          border-radius:7px;
          cursor:pointer;
          font-size:1rem;
          display:flex;
          align-items:center;
          justify-content:center;
          color:#555;
        }

        .modal-close:hover {
          background:#e4ede8;
        }

        .modal-body {
          padding:20px 22px;
        }

        .modal-footer {
          padding:14px 22px;
          border-top:1px solid #e4ede8;
          display:flex;
          justify-content:flex-end;
          gap:10px;
          position:sticky;
          bottom:0;
          background:#fff;
        }

        .order-summary {
          border:1px solid #e4ede8;
          border-radius:10px;
          padding:12px;
          margin-bottom:16px;
          background:#fafcfa;
        }

        .order-summary-row {
          display:flex;
          justify-content:flex-start;
          gap:6px;
          font-size:0.8rem;
          margin-bottom:8px;
        }

        .order-summary-row:last-child {
          margin-bottom:0;
        }

        .order-summary-row span:first-child {
          color:#6b7c6b;
          flex-shrink:0;
        }

        .order-summary-row span:last-child {
          color:#1a2e20;
          font-weight:600;
          text-align:left;
        }

        .form-group {
          margin-bottom:15px;
        }

        .form-group label {
          display:block;
          font-size:0.78rem;
          font-weight:600;
          color:#333;
          margin-bottom:5px;
        }

        .form-control {
          width:100%;
          border:1.5px solid #dde5d9;
          border-radius:8px;
          padding:9px 12px;
          font-size:0.85rem;
          color:#333;
          outline:none;
          transition:border-color 0.2s,box-shadow 0.2s;
          font-family:inherit;
          background:#fff;
        }

        .form-control:focus {
          border-color:#1a5c38;
          box-shadow:0 0 0 3px rgba(26,92,56,0.1);
        }

        .btn-cancel {
          padding:9px 18px;
          border:1.5px solid #dde5d9;
          border-radius:8px;
          background:#fff;
          font-size:0.85rem;
          font-weight:600;
          color:#555;
          cursor:pointer;
        }

        .btn-cancel:hover {
          background:#f3f7f3;
        }

        .btn-save {
          padding:9px 20px;
          border:none;
          border-radius:8px;
          background:#1a5c38;
          color:#fff;
          font-size:0.85rem;
          font-weight:600;
          cursor:pointer;
          display:flex;
          align-items:center;
          gap:7px;
        }

        .btn-save:hover {
          background:#14472b;
        }

        .btn-save:disabled {
          opacity:0.7;
          cursor:not-allowed;
        }

        .spin {
          width:14px;
          height:14px;
          border:2px solid rgba(255,255,255,0.4);
          border-top-color:#fff;
          border-radius:50%;
          animation:spinAnim 0.7s linear infinite;
        }

        @keyframes spinAnim {
          to { transform:rotate(360deg); }
        }

        .toast {
          position:fixed;
          bottom:28px;
          right:28px;
          padding:12px 18px;
          border-radius:10px;
          font-size:0.83rem;
          font-weight:600;
          color:#fff;
          z-index:9999;
          display:flex;
          align-items:center;
          gap:8px;
          box-shadow:0 8px 24px rgba(0,0,0,0.15);
          animation:toastIn 0.2s ease;
        }

        @keyframes toastIn {
          from { opacity:0; transform:translateY(10px); }
          to { opacity:1; transform:translateY(0); }
        }

        .toast.success {
          background:#1a5c38;
        }

        .toast.error {
          background:#dc2626;
        }

        @media(max-width:900px) {
          .ord-stats {
            grid-template-columns:repeat(2,1fr);
          }
        }

        @media(max-width:640px) {
          .ord-stats {
            grid-template-columns:1fr;
          }
        }

        .order-items-modal {
  max-width: 1180px;
}

.order-info-card {
  margin-bottom: 20px;
}

.order-info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.order-info-col:first-child {
  border-right: 1px solid #e4ede8;
  padding-right: 24px;
}

.order-info-col:last-child {
  padding-left: 24px;
}

@media (max-width: 560px) {
  .order-info-grid {
    grid-template-columns: 1fr;
  }

  .order-info-col:first-child {
    border-right: none;
    border-bottom: 1px solid #e4ede8;
    padding-right: 0;
    padding-bottom: 10px;
    margin-bottom: 10px;
  }

  .order-info-col:last-child {
    padding-left: 0;
  }
}

.order-id-text {
  font-family: monospace;
  font-size: 0.75rem;
}

.order-items-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 18px;
  align-items: flex-start;
}

.order-items-left {
  min-width: 0;
}

.order-items-right {
  width: 100%;
}

.items-table-wrap {
  width: 100%;
  overflow-x: auto;
  border: 1px solid #e4ede8;
  border-radius: 10px;
  background: #fff;
}

.items-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;
  min-width: 760px;
}

.items-table th {
  text-align: left;
  padding: 10px 12px;
  font-size: 0.7rem;
  font-weight: 700;
  color: #6b7c6b;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  background: #f9fbf9;
  border-bottom: 1px solid #e4ede8;
  white-space: nowrap;
}

.items-table td {
  padding: 12px;
  color: #333;
  border-bottom: 1px solid #f0f4f0;
  vertical-align: middle;
  white-space: nowrap;
}

.items-table tbody tr:last-child td {
  border-bottom: none;
}

.items-table tbody tr:hover td {
  background: #fafcfa;
}

.item-product-name {
  font-weight: 600;
  color: #1a2e20;
  white-space: normal;
  min-width: 180px;
}

.items-empty {
  text-align: center;
  padding: 28px 12px;
  color: #aaa;
  font-size: 0.85rem;
}

.pricing-summary-card {
  border: 1px solid #e4ede8;
  border-radius: 12px;
  background: #fff;
  padding: 16px;
  position: sticky;
  top: 12px;
}

.pricing-summary-card h4 {
  margin: 0 0 14px;
  font-size: 0.95rem;
  font-weight: 800;
  color: #1a2e20;
}

.pricing-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  font-size: 0.82rem;
  border-bottom: 1px solid #f0f4f0;
}

.pricing-row span {
  color: #6b7c6b;
  font-weight: 600;
}

.pricing-row strong {
  color: #1a2e20;
  font-weight: 700;
  white-space: nowrap;
}

.pricing-divider {
  margin: 8px -16px;
  height: 1px;
  background: #e4ede8;
}

.pricing-row.final {
  border-bottom: none;
  background: #f0f9f4;
  margin: 0 -8px;
  padding: 12px 8px;
  border-radius: 8px;
}

.pricing-row.final span,
.pricing-row.final strong {
  color: #1a5c38;
  font-size: 0.9rem;
  font-weight: 800;
}

@media (max-width: 920px) {
  .order-items-layout {
    grid-template-columns: 1fr;
  }

  .pricing-summary-card {
    position: static;
  }
}
      `}</style>

      <div className="ord-page">
        {/* Stats */}
        <div className="ord-stats">
          {[
            {
              label: "Total Orders",
              val: totalCount,
              icon: "ph-shopping-cart-simple",
              bg: "#e8f5ee",
              color: "#1a5c38",
            },
            {
              label: "Order Placed",
              val: getPlacedCount(),
              icon: "ph-package",
              bg: "#fef3c7",
              color: "#92400e",
            },
            {
              label: "Delivered",
              val: getDeliveredCount(),
              icon: "ph-check-circle",
              bg: "#dcfce7",
              color: "#166534",
            },
            {
              label: "Total Amount",
              val: formatNumber(getTotalAmount()),
              icon: "ph-currency-inr",
              bg: "#eff6ff",
              color: "#2563eb",
            },
          ].map((s) => (
            <div className="ord-stat" key={s.label}>
              <div
                className="ord-stat-icon"
                style={{ background: s.bg, color: s.color }}
              >
                <i className={`ph ${s.icon}`} />
              </div>
              <div>
                <div className="ord-stat-val">{s.val}</div>
                <div className="ord-stat-lbl">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="ord-filters">
          <div className="filter-search">
            <i className="ph ph-magnifying-glass" />
            <input
              placeholder="Search orders by name, email"
              value={search}
              onChange={(e) => setSearch(e.target.value.replace(/^\s+/, ''))}
            />
          </div>

          <select
            className="filter-select"
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="All">All Status</option>
            {ORDER_STATUS_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="ord-table-wrap">
          <div style={{ overflowX: "auto" }}>
            <table className="ord-table">
              <thead>
                <tr>
                  <th>Sr No</th>
                  <th>Full Name</th>
                  <th>Email/Phone No</th>
                  <th>Final Amount</th>
                  <th>Status</th>
                  <th>Order Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="skeleton-row">
                      <td>
                        <div
                          className="skeleton"
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 7,
                          }}
                        />
                      </td>
                      <td>
                        <div className="skeleton" style={{ width: "70%" }} />
                      </td>
                      <td>
                        <div className="skeleton" style={{ width: "80%" }} />
                      </td>
                      <td>
                        <div className="skeleton" style={{ width: 90 }} />
                      </td>
                      <td>
                        <div className="skeleton" style={{ width: 90 }} />
                      </td>
                      <td>
                        <div className="skeleton" style={{ width: 90 }} />
                      </td>
                      <td>
                        <div className="skeleton" style={{ width: 40 }} />
                      </td>
                    </tr>
                  ))
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <div className="ord-empty">
                        <i className="ph ph-shopping-cart-simple" />
                        <p>No orders found.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginated.map((row, i) => (
                    <tr key={row.OrderKeyID}>
                      <td>
                        <div className="sr-no">
                          {(safePage - 1) * PAGE_SIZE + i + 1}
                        </div>
                      </td>

                      <td>
                        <div className="customer-cell">
                          <div className="c-name">{getFullName(row)}</div>
                        </div>
                      </td>

                      <td>
                        <div className="contact-cell">
                          <div className="c-email">{row.Email ?? "—"}</div>
                          <div className="c-phone">{getPhone(row)}</div>
                        </div>
                      </td>

                      <td>
                        <span className="amount-text">
                          {formatAmount(row.FinalAmount)}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`status-badge ${getStatusClass(
                            row.OrderStatus,
                          )}`}
                        >
                          {getStatusText(row)}
                        </span>
                      </td>

                      <td>{formatDate(row.OrderDate)}</td>

                      <td>
                        <div className="action-btns">
                          <button
                            className="act-btn update"
                            title="View Order Items"
                            onClick={() => openOrderItemsModal(row)}
                          >
                            <i className="ph ph-eye" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!loading && filtered.length > 0 && (
            <div className="pagination-row">
              <div className="pagination-info">
                Showing{" "}
                <b>
                  {(safePage - 1) * PAGE_SIZE + 1}–
                  {Math.min(safePage * PAGE_SIZE, filtered.length)}
                </b>{" "}
                of <b>{filtered.length}</b> orders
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
                    ) {
                      return (
                        <button
                          key={n}
                          className={`pg-btn ${n === safePage ? "active" : ""}`}
                          onClick={() => setPage(n)}
                        >
                          {n}
                        </button>
                      );
                    }

                    if (n === safePage - 2 || n === safePage + 2) {
                      return (
                        <span key={n} className="pg-dots">
                          …
                        </span>
                      );
                    }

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

        {modal === "items" && selectedRow && (
          <div className="modal-backdrop" onClick={closeModal}>
            <div
              className="modal-box order-items-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h3>Order Items</h3>
                <button className="modal-close" onClick={closeModal}>
                  <i className="ph ph-x" />
                </button>
              </div>

              <div className="modal-body">
                {/* Customer / Order Info */}
                <div className="order-summary order-info-card">
                  <div className="order-info-grid">
                    <div className="order-info-col">
                      <div className="order-summary-row">
                        <span>Order ID :</span>
                        <span className="order-id-text">
                          {getOrderIdDisplay(selectedRow)}
                        </span>
                      </div>

                      <div className="order-summary-row">
                        <span>Customer :</span>
                        <span>{getFullName(selectedRow)}</span>
                      </div>

                      <div className="order-summary-row">
                        <span>Email :</span>
                        <span>{selectedRow.Email ?? "—"}</span>
                      </div>

                      <div className="order-summary-row">
                        <span>Phone :</span>
                        <span>{getPhone(selectedRow)}</span>
                      </div>
                    </div>

                    <div className="order-info-col">
                      <div className="order-summary-row">
                        <span>Address :</span>
                        <span>{getAddress(selectedRow)}</span>
                      </div>

                      <div className="order-summary-row">
                        <span>Order Date :</span>
                        <span>{formatDate(selectedRow.OrderDate)}</span>
                      </div>

                      <div className="order-summary-row">
                        <span>Order Status :</span>
                        <span
                          className={`status-badge ${getStatusClass(
                            selectedRow.OrderStatus,
                          )}`}
                        >
                          {getStatusText(selectedRow)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Left + Right Layout */}
                <div className="order-items-layout">
                  {/* Left: Items Table */}
                  <div className="order-items-left">
                    <div className="items-table-wrap">
                      <table className="items-table">
                        <thead>
                          <tr>
                            <th>Sr No</th>
                            <th>Product</th>
                            <th>Size</th>
                            <th>Price</th>
                            <th>Discount</th>
                            <th>Final Price</th>
                            <th>Qty</th>
                            <th>Subtotal</th>
                          </tr>
                        </thead>

                        <tbody>
                          {Array.isArray(selectedRow.OrderItems) &&
                          selectedRow.OrderItems.length > 0 ? (
                            selectedRow.OrderItems.map((item, index) => (
                              <tr key={item.orderItemKeyID ?? index}>
                                <td>{index + 1}</td>

                                <td>
                                  <div className="item-product-name">
                                    {item.productName ?? "—"}
                                  </div>
                                </td>

                                <td>
                                  {item.productSize ?? "—"}{" "}
                                  {item.productUnit ?? ""}
                                </td>

                                <td>{formatAmount(item.price)}</td>

                                <td>{item.discountPercentage ?? "0"}%</td>

                                <td>{formatAmount(item.finalUnitPrice)}</td>

                                <td>{item.quantity ?? 0}</td>

                                <td>
                                  <strong>{formatAmount(item.subTotal)}</strong>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={8}>
                                <div className="items-empty">
                                  No order items found.
                                </div>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Right: Pricing Summary */}
                  <div className="order-items-right">
                    <div className="pricing-summary-card">
                      <h4>Pricing Summary</h4>

                      <div className="pricing-row">
                        <span>Sub Total</span>
                        <strong>{formatAmount(selectedRow.SubTotal)}</strong>
                      </div>

                      <div className="pricing-row">
                        <span>Shipping</span>
                        <strong>{formatAmount(selectedRow.Shipping)}</strong>
                      </div>

                      <div className="pricing-row">
                        <span>GST</span>
                        <strong>{formatAmount(selectedRow.GST)}</strong>
                      </div>

                      <div className="pricing-row">
                        <span>Coupon Amount</span>
                        <strong>
                          {formatAmount(selectedRow.CouponAmount)}
                        </strong>
                      </div>

                      <div className="pricing-divider" />

                      <div className="pricing-row final">
                        <span>Final Amount</span>
                        <strong>{formatAmount(selectedRow.FinalAmount)}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button className="btn-cancel" onClick={closeModal}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {toast && (
          <div className={`toast ${toast.type}`}>
            <i
              className={`ph ${
                toast.type === "success"
                  ? "ph-check-circle"
                  : "ph-warning-circle"
              }`}
            />
            {toast.msg}
          </div>
        )}
      </div>
    </>
  );
}
