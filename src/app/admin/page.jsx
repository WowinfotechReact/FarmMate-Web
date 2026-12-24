"use client";
import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { OrderListApi } from "@/services/Order/orderService";
import { DashboardCountApi } from "@/services/Dashboard/dashboardService";

const STATS_META = [
  {
    key: "totalRevenue",
    label: "Total Revenue",
    icon: "ph-currency-inr",
    color: "#1a5c38",
    bg: "#e8f5ee",
  },
  {
    key: "totalOrders",
    label: "Total Orders",
    icon: "ph-shopping-cart",
    color: "#2563eb",
    bg: "#eff6ff",
  },
  {
    key: "totalProducts",
    label: "Active Products",
    icon: "ph-plant",
    color: "#7c3aed",
    bg: "#f5f3ff",
  },
  {
    key: "totalCustomers",
    label: "Total Customers",
    icon: "ph-users",
    color: "#d97706",
    bg: "#fffbeb",
    href: "/admin/users",
  },
];

const RECENT_ORDERS = [
  {
    id: "#ORD-1091",
    customer: "Ramesh Patel",
    product: "Koncert-G Biofertilizer",
    amount: "₹1,200",
    status: "Delivered",
    date: "15 Jun 2026",
  },
  {
    id: "#ORD-1090",
    customer: "Sunita Yadav",
    product: "RootaNZa 500ml",
    amount: "₹850",
    status: "Processing",
    date: "15 Jun 2026",
  },
  {
    id: "#ORD-1089",
    customer: "Ankit Sharma",
    product: "KeyPhos Micronutrient",
    amount: "₹2,300",
    status: "Shipped",
    date: "14 Jun 2026",
  },
  {
    id: "#ORD-1088",
    customer: "Priya Deshpande",
    product: "Sacchurium 1L",
    amount: "₹680",
    status: "Pending",
    date: "14 Jun 2026",
  },
  {
    id: "#ORD-1087",
    customer: "Vijay Kolhe",
    product: "KeyZinc 250ml",
    amount: "₹450",
    status: "Cancelled",
    date: "13 Jun 2026",
  },
];

const STATUS_COLORS = {
  Delivered: { bg: "#e8f5ee", color: "#1a5c38" },
  Processing: { bg: "#eff6ff", color: "#2563eb" },
  Shipped: { bg: "#f5f3ff", color: "#7c3aed" },
  Pending: { bg: "#fffbeb", color: "#d97706" },
  Cancelled: { bg: "#fef2f2", color: "#dc2626" },
};

const QUICK_ACTIONS = [
  {
    label: "Add Product",
    icon: "ph-plus-circle",
    href: "/admin/products",
    color: "#1a5c38",
  },
  {
    label: "View Orders",
    icon: "ph-shopping-cart",
    href: "/admin/orders",
    color: "#2563eb",
  },
  {
    label: "Manage Blogs",
    icon: "ph-newspaper",
    href: "/admin/blogs",
    color: "#7c3aed",
  },
  {
    label: "Consultations",
    icon: "ph-headset",
    href: "/admin/consultation",
    color: "#d97706",
  },
  {
    label: "Users",
    icon: "ph-users",
    href: "/admin/users",
    color: "#d97706",
  },
];

export default function AdminDashboard() {
  const [recentOrders, setRecentOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [counts, setCounts] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
  });
  const [countsLoading, setCountsLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const getGreeting = (date) => {
    const hour = date.getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const getTodayLabel = (date) =>
    date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

  // const ORDER_STATUS_META = {
  //   1: { label: "Order Placed", bg: "#fef3c7", color: "#92400e" },
  //   2: { label: "Confirmed", bg: "#dbeafe", color: "#1d4ed8" },
  //   3: { label: "Shipped", bg: "#ede9fe", color: "#6d28d9" },
  //   4: { label: "Delivered", bg: "#dcfce7", color: "#166534" },
  //   5: { label: "Cancelled", bg: "#fee2e2", color: "#b91c1c" },
  // };

  const formatAmount = (amount) => {
    const value = Number(amount ?? 0);

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(value);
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

  const getFullName = (row) => {
    const firstName = row.FirstName ?? "";
    const lastName = row.LastName ?? "";
    const fullName = `${firstName} ${lastName}`.trim();

    return fullName || "—";
  };

  const getProductName = (row) => {
    const items = Array.isArray(row.OrderItems) ? row.OrderItems : [];

    if (items.length === 0) return "—";

    const firstProduct = items[0]?.productName ?? "—";

    if (items.length === 1) return firstProduct;

    return `${firstProduct} +${items.length - 1} more`;
  };

  // const getStatusMeta = (row) => {
  //   const status = Number(row.OrderStatus);
  //   const meta = ORDER_STATUS_META[status];

  //   return {
  //     label: row.OrderStatusText ?? meta?.label ?? "—",
  //     bg: meta?.bg ?? "#f3f4f6",
  //     color: meta?.color ?? "#555",
  //   };
  // };

  const fetchRecentOrders = useCallback(async () => {
    setOrdersLoading(true);

    const { data, error } = await OrderListApi({
      pageNo: 0,
      pageSize: 5,
      searchKeyword: "",
    });

    if (data) {
      const list = Array.isArray(data.responseData?.data)
        ? data.responseData.data
        : Array.isArray(data.data)
          ? data.data
          : Array.isArray(data)
            ? data
            : [];

      const sortedList = [...list].sort(
        (a, b) => new Date(b.OrderDate) - new Date(a.OrderDate),
      );

      setRecentOrders(sortedList.slice(0, 5));
    } else {
      console.error(error || "Failed to load recent orders.");
      setRecentOrders([]);
    }

    setOrdersLoading(false);
  }, []);

  useEffect(() => {
    fetchRecentOrders();
  }, [fetchRecentOrders]);

  const fetchDashboardCounts = useCallback(async () => {
    setCountsLoading(true);

    const { data, error } = await DashboardCountApi();

    if (data) {
      const d = data.responseData?.data ?? {};

      setCounts({
        totalRevenue: Number(d.totalRevenue ?? 0),
        totalOrders: Number(d.totalOrders ?? 0),
        totalProducts: Number(d.activeProducts ?? 0),
        totalCustomers: Number(d.totalCustomers ?? 0),
      });
    } else {
      console.error(error || "Failed to load dashboard count.");
    }

    setCountsLoading(false);
  }, []);

  useEffect(() => {
    fetchDashboardCounts();
  }, [fetchDashboardCounts]);

  const formatStatValue = (key, value) => {
    if (key === "totalRevenue") return formatAmount(value);
    return new Intl.NumberFormat("en-IN").format(value ?? 0);
  };

  return (
    <>
      <Helmet>
        <title>Dashboard | Agri Search Admin</title>
      </Helmet>
      <style>{`
        .dash-welcome {
          margin-bottom: 24px;
        }
        .dash-welcome h2 {
          font-size: 1.4rem;
          font-weight: 700;
          color: #1a2e20;
          margin-bottom: 4px;
        }
        .dash-welcome p {
          font-size: 0.85rem;
          color: #6b7c6b;
        }

        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }
        .stat-card {
          background: #fff;
          border-radius: 12px;
          padding: 20px;
          border: 1px solid #e4ede8;
          display: flex;
          flex-direction: column;
          gap: 12px;
          text-decoration: none;
          transition: border-color 0.15s;
        }
        a.stat-card:hover {
          border-color: #1a5c38;
          text-decoration: none;
        }
        .stat-card-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
        }
        .stat-icon {
          width: 44px; height: 44px;
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.3rem;
        }
        .stat-change {
          font-size: 0.72rem;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: 20px;
        }
        .stat-change.up { background: #e8f5ee; color: #1a5c38; }
        .stat-change.down { background: #fef2f2; color: #dc2626; }
        .stat-value {
          font-size: 1.6rem;
          font-weight: 700;
          color: #1a2e20;
          line-height: 1;
        }
        .stat-label {
          font-size: 0.78rem;
          color: #6b7c6b;
          font-weight: 500;
        }

        /* Two column layout */
        .dash-row {
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 20px;
          margin-bottom: 24px;
        }

        /* Panel */
        .dash-panel {
          background: #fff;
          border-radius: 12px;
          border: 1px solid #e4ede8;
          overflow: hidden;
        }
        .panel-header {
          padding: 16px 20px;
          border-bottom: 1px solid #e4ede8;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .panel-header h3 {
          font-size: 0.9rem;
          font-weight: 700;
          color: #1a2e20;
        }
        .panel-header a {
          font-size: 0.78rem;
          color: #1a5c38;
          text-decoration: none;
          font-weight: 600;
        }
        .panel-header a:hover { text-decoration: underline; }

        /* Orders Table */
        .orders-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.82rem;
        }
        .orders-table th {
          text-align: left;
          padding: 10px 16px;
          font-size: 0.72rem;
          font-weight: 700;
          color: #6b7c6b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          background: #f9fbf9;
          border-bottom: 1px solid #e4ede8;
        }
        .orders-table td {
          padding: 12px 16px;
          color: #333;
          border-bottom: 1px solid #f0f4f0;
          vertical-align: middle;
        }
        .orders-table tr:last-child td { border-bottom: none; }
        .orders-table tr:hover td { background: #fafcfa; }
        .order-id { font-weight: 600; color: #1a5c38; }
        .status-badge {
          display: inline-block;
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 0.72rem;
          font-weight: 600;
        }

        /* Quick actions */
        .quick-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          padding: 16px;
        }
        .quick-action {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 16px 8px;
          border-radius: 10px;
          border: 1.5px solid #e4ede8;
          text-decoration: none;
          font-size: 0.78rem;
          font-weight: 600;
          color: #333;
          cursor: pointer;
          transition: border-color 0.15s, background 0.15s;
          text-align: center;
        }
        .quick-action i {
          font-size: 1.4rem;
        }
        .quick-action:hover {
          border-color: currentColor;
          background: #f9fbf9;
          text-decoration: none;
        }

        /* Low stock */
        .low-stock-list { padding: 4px 0; }
        .stock-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 20px;
          border-bottom: 1px solid #f0f4f0;
          font-size: 0.82rem;
        }
        .stock-item:last-child { border-bottom: none; }
        .stock-name { color: #333; font-weight: 500; }
        .stock-qty {
          font-size: 0.75rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 12px;
          background: #fef2f2;
          color: #dc2626;
        }

        @media (max-width: 1100px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
          .dash-row { grid-template-columns: 1fr; }
        }
        @media (max-width: 600px) {
          .stats-grid { grid-template-columns: 1fr 1fr; }
          .orders-table th:nth-child(3),
          .orders-table td:nth-child(3),
          .orders-table th:nth-child(5),
          .orders-table td:nth-child(5) { display: none; }
        }
      `}</style>

      {/* Welcome */}
      <div className="dash-welcome">
        <h2>{getGreeting(now)}, Admin 👋</h2>
        <p>Here's what's happening with your store today — {getTodayLabel(now)}</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {STATS_META.map((s) => {
          const Card = s.href ? Link : "div";
          return (
            <Card
              className="stat-card"
              key={s.key}
              {...(s.href ? { href: s.href } : {})}
            >
              <div className="stat-card-top">
                <div
                  className="stat-icon"
                  style={{ background: s.bg, color: s.color }}
                >
                  <i className={`ph ${s.icon}`} />
                </div>
              </div>
              <div>
                <div className="stat-value">
                  {countsLoading ? "…" : formatStatValue(s.key, counts[s.key])}
                </div>
                <div className="stat-label">{s.label}</div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Main row */}
      <div className="dash-row">
        {/* Recent orders */}
        <div className="dash-panel">
          <div className="panel-header">
            <h3>Recent Orders</h3>
            <Link href="/admin/orders">View all →</Link>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Amount</th>
                  <th>Date</th>
                  {/* <th>Status</th> */}
                </tr>
              </thead>
              <tbody>
                {ordersLoading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index}>
                      <td
                        colSpan={6}
                        style={{ color: "#888", padding: "14px" }}
                      >
                        Loading order...
                      </td>
                    </tr>
                  ))
                ) : recentOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      style={{
                        textAlign: "center",
                        color: "#888",
                        padding: "24px",
                      }}
                    >
                      No recent orders found.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((o) => {
                    // const sc = getStatusMeta(o);

                    return (
                      <tr key={o.OrderKeyID}>
                        <td className="order-id">#{o.OrderID}</td>

                        <td>{getFullName(o)}</td>

                        <td>{getProductName(o)}</td>

                        <td style={{ fontWeight: 600 }}>
                          {formatAmount(o.FinalAmount)}
                        </td>

                        <td style={{ color: "#888" }}>
                          {formatDate(o.OrderDate)}
                        </td>

                        {/* <td>
                          <span
                            className="status-badge"
                            style={{ background: sc.bg, color: sc.color }}
                          >
                            {sc.label}
                          </span>
                        </td> */}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Quick Actions */}
          <div className="dash-panel">
            <div className="panel-header">
              <h3>Quick Actions</h3>
            </div>
            <div className="quick-grid">
              {QUICK_ACTIONS.map((a) => (
                <Link
                  href={a.href}
                  key={a.label}
                  className="quick-action"
                  style={{ color: a.color }}
                >
                  <i className={`ph ${a.icon}`} />
                  {a.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Low Stock */}
          {/* <div className="dash-panel">
            <div className="panel-header">
              <h3>Low Stock Alert</h3>
              <Link href="/admin/products">Manage →</Link>
            </div>
            <div className="low-stock-list">
              {[
                { name: "Koncert Biofertilizer 1L", qty: 4 },
                { name: "RootaNZa 250ml", qty: 2 },
                { name: "KeyPotash Liquid", qty: 7 },
                { name: "Sacchurium 500ml", qty: 3 },
              ].map((item) => (
                <div className="stock-item" key={item.name}>
                  <span className="stock-name">{item.name}</span>
                  <span className="stock-qty">{item.qty} left</span>
                </div>
              ))}
            </div>
          </div> */}
        </div>
      </div>
    </>
  );
}