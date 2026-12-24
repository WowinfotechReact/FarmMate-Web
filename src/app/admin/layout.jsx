"use client";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { HelmetProvider } from "react-helmet-async";

const NAV_ITEMS = [
  {
    group: "Main",
    items: [
      { href: "/admin", label: "Dashboard", icon: "ph-squares-four" },
      { href: "/admin/users", label: "Users", icon: "ph-users" },
    ],
  },
  {
    group: "Content",
    items: [
      { href: "/admin/banners", label: "Banners", icon: "ph-images" },
      { href: "/admin/blogs", label: "Blogs", icon: "ph-newspaper" },
      { href: "/admin/testimonials", label: "Testimonials", icon: "ph-quotes" },
    ],
  },
  {
    group: "Catalogue",
    items: [
      { href: "/admin/products", label: "Products", icon: "ph-plant" },
      { href: "/admin/orders", label: "Orders", icon: "ph-plant" },
      // { href: "/admin/product-images", label: "Product Images", icon: "ph-images" },
    ],
  },
  {
    group: "Master",
    items: [
      {
        href: "/admin/category-master",
        label: "Category Master",
        icon: "ph-tag",
      },
      { href: "/admin/crop-master", label: "Crop Master", icon: "ph-plant" },
      {
        href: "/admin/consultation-topic",
        label: "Consultation Topic",
        icon: "ph-chat-dots",
      },
      { href: "/admin/product-unit", label: "Product Unit", icon: "ph-ruler" },
      { href: "/admin/coupons", label: "Coupons", icon: "ph-ticket" },
      { href: "/admin/offer-section", label: "Offer", icon: "ph-percent" },
    ],
  },
  {
    group: "Enquiries",
    items: [
      { href: "/admin/enquiry", label: "Enquiry", icon: "ph-envelope" },
      {
        href: "/admin/consultation",
        label: "Consultation",
        icon: "ph-headset",
      },
    ],
  },
  // {
  //   group: "Settings",
  //   items: [
  //     { href: "/admin/settings", label: "Settings", icon: "ph-gear" },
  //   ],
  // },
];

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Auth guard — check both flag and token
  useEffect(() => {
    const auth = sessionStorage.getItem("admin_auth");
    const token = sessionStorage.getItem("admin_token");
    if (!auth || !token) {
      router.replace("/admin-login");
    }
  }, [router]);

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const confirmLogout = () => setShowLogoutConfirm(true);

  const handleLogout = () => {
    sessionStorage.removeItem("admin_auth");
    sessionStorage.removeItem("admin_token");
    sessionStorage.removeItem("admin_user");
    localStorage.clear();
    router.push("/admin-login");
  };

  const isActive = (href) =>
    href === "/admin"
      ? pathname === "/admin"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <HelmetProvider>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .admin-root {
          display: flex;
          min-height: 100vh;
          background: #f3f7f3;
          font-family: 'Inter', 'Segoe UI', sans-serif;
        }

        /* ── SIDEBAR ── */
        .admin-sidebar {
          width: 240px;
          flex-shrink: 0;
          background: #0d3320;
          display: flex;
          flex-direction: column;
          position: fixed;
          top: 0; left: 0;
          height: 100vh;
          z-index: 200;
          transition: transform 0.25s ease;
        }
        .admin-sidebar.closed { transform: translateX(-100%); }

        .sidebar-brand {
          padding: 20px 18px 16px;
          border-bottom: 1px solid rgba(255,255,255,0.08);
          display: flex; align-items: center; gap: 10px;
        }
        .sidebar-brand .brand-icon {
          width: 36px; height: 36px;
          background: #1a5c38; border-radius: 8px;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .sidebar-brand .brand-text { line-height: 1.2; }
        .sidebar-brand .brand-name { font-size: 0.85rem; font-weight: 700; color: #fff; letter-spacing: 0.4px; }
        .sidebar-brand .brand-sub { font-size: 0.65rem; color: rgba(255,255,255,0.45); letter-spacing: 0.3px; }

        .sidebar-admin-badge {
          margin: 12px 14px;
          background: rgba(255,255,255,0.06);
          border-radius: 8px; padding: 10px 12px;
          display: flex; align-items: center; gap: 10px;
        }
        .admin-avatar {
          width: 32px; height: 32px;
          background: linear-gradient(135deg, #2e8b57, #1a5c38);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.8rem; font-weight: 700; color: #fff; flex-shrink: 0;
        }
        .admin-info .admin-name { font-size: 0.78rem; font-weight: 600; color: #fff; }
        .admin-info .admin-role { font-size: 0.65rem; color: rgba(255,255,255,0.4); }

        .sidebar-nav {
          flex: 1; overflow-y: auto; padding: 8px 0;
          scrollbar-width: thin;
          scrollbar-color: rgba(255,255,255,0.1) transparent;
        }
        .nav-group-label {
          font-size: 0.62rem; font-weight: 700;
          color: rgba(255,255,255,0.28); letter-spacing: 0.9px;
          text-transform: uppercase; padding: 14px 18px 5px;
        }
        .nav-item {
          display: flex; align-items: center; gap: 10px;
          padding: 9px 18px; font-size: 0.83rem; font-weight: 500;
          color: rgba(255,255,255,0.6); text-decoration: none;
          cursor: pointer; transition: background 0.15s, color 0.15s;
          border-left: 3px solid transparent;
        }
        .nav-item i { font-size: 1rem; flex-shrink: 0; }
        .nav-item:hover { background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.9); text-decoration: none; }
        .nav-item.active { background: rgba(46,139,87,0.18); color: #5dd99a; border-left-color: #2e8b57; font-weight: 600; }

        .sidebar-footer {
          padding: 12px 14px 16px;
          border-top: 1px solid rgba(255,255,255,0.08);
        }
        .logout-btn {
          display: flex; align-items: center; gap: 10px;
          width: 100%; padding: 10px 14px;
          font-size: 0.83rem; font-weight: 600; color: #ff7b7b;
          background: rgba(255,80,80,0.08); border: 1px solid rgba(255,80,80,0.15);
          border-radius: 8px; cursor: pointer; transition: background 0.15s, color 0.15s;
        }
        .logout-btn:hover { background: rgba(255,80,80,0.16); color: #ff9a9a; }
        .logout-btn i { font-size: 1rem; }

        /* ── MAIN ── */
        .admin-main { margin-left: 240px; flex: 1; display: flex; flex-direction: column; min-width: 0; }

        /* ── TOPBAR ── */
        .admin-topbar {
          height: 60px; background: #fff;
          border-bottom: 1px solid #e4ede8;
          display: flex; align-items: center;
          padding: 0 24px; gap: 16px;
          position: sticky; top: 0; z-index: 100;
          box-shadow: 0 1px 4px rgba(0,0,0,0.04);
        }
        .topbar-hamburger {
          display: none; background: none; border: none;
          cursor: pointer; font-size: 1.2rem; color: #333; padding: 4px;
        }
        .topbar-title { font-size: 0.95rem; font-weight: 600; color: #1a2e20; flex: 1; }
        .topbar-search {
          display: flex; align-items: center;
          background: #f3f7f3; border: 1.5px solid #dde5d9;
          border-radius: 8px; padding: 6px 12px; gap: 8px; width: 220px;
        }
        .topbar-search input { border: none; background: none; outline: none; font-size: 0.82rem; color: #333; width: 100%; }
        .topbar-search i { color: #888; font-size: 0.85rem; }
        .topbar-actions { display: flex; align-items: center; gap: 8px; }
        .topbar-icon-btn {
          width: 36px; height: 36px; border: 1.5px solid #dde5d9;
          border-radius: 8px; background: #fff;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; color: #555; font-size: 1rem; position: relative; transition: background 0.15s;
        }
        .topbar-icon-btn:hover { background: #f0f9f4; }
        .notif-dot {
          width: 7px; height: 7px; background: #e74c3c;
          border-radius: 50%; position: absolute; top: 5px; right: 5px;
        }

        /* ── CONTENT ── */
        .admin-content { padding: 28px; flex: 1; }

        /* ── OVERLAY ── */
        .sidebar-overlay {
          display: none; position: fixed; inset: 0;
          background: rgba(0,0,0,0.5); z-index: 199;
        }

        /* ── RESPONSIVE ── */
        @media (max-width: 900px) {
          .admin-sidebar { transform: translateX(-100%); }
          .admin-sidebar.open { transform: translateX(0); }
          .admin-main { margin-left: 0; }
          .topbar-hamburger { display: flex; }
          .sidebar-overlay.active { display: block; }
          .topbar-search { width: 160px; }
        }
        @media (max-width: 480px) {
          .admin-content { padding: 16px; }
          .topbar-search { display: none; }
        }
      `}</style>

      <div className="admin-root">
        <div
          className={`sidebar-overlay ${sidebarOpen ? "active" : ""}`}
          onClick={() => setSidebarOpen(false)}
        />

        {/* ── SIDEBAR ── */}
        <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
          <div className="sidebar-brand">
            <div className="brand-icon">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path
                  d="M10 2C10 2 6 5.5 6 10.5C6 13.5 7.5 16 10 17C12.5 16 14 13.5 14 10.5C14 5.5 10 2 10 2Z"
                  fill="white"
                  opacity="0.9"
                />
                <line
                  x1="10"
                  y1="8"
                  x2="10"
                  y2="17"
                  stroke="white"
                  strokeWidth="1.2"
                />
              </svg>
            </div>
            <div className="brand-text">
              <div className="brand-name">AGRI SEARCH</div>
              <div className="brand-sub">(INDIA) PVT. LTD.</div>
            </div>
          </div>

          <div className="sidebar-admin-badge">
            <div className="admin-avatar">A</div>
            <div className="admin-info">
              <div className="admin-name">Administrator</div>
              <div className="admin-role">Super Admin</div>
            </div>
          </div>

          <nav className="sidebar-nav">
            {NAV_ITEMS.map((group) => (
              <div key={group.group}>
                <div className="nav-group-label">{group.group}</div>
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`nav-item ${isActive(item.href) ? "active" : ""}`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <i className={`ph ${item.icon}`} />
                    {item.label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>

          <div className="sidebar-footer">
            <button className="logout-btn" onClick={confirmLogout}>
              <i className="ph ph-sign-out" />
              Logout
            </button>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <div className="admin-main">
          <header className="admin-topbar">
            <button
              className="topbar-hamburger"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
            >
              <i className="ph ph-list" />
            </button>
            <div className="topbar-title">
              {NAV_ITEMS.flatMap((g) => g.items).find((i) => isActive(i.href))
                ?.label ?? "Admin Panel"}
            </div>
            {/* <div className="topbar-search">
              <i className="ph ph-magnifying-glass" />
              <input type="text" placeholder="Search anything…" />
            </div>
            <div className="topbar-actions">
              <div className="topbar-icon-btn">
                <i className="ph ph-bell" />
                <span className="notif-dot" />
              </div>
              <div className="topbar-icon-btn">
                <i className="ph ph-user-circle" />
              </div>
            </div> */}
          </header>
          <main className="admin-content">{children}</main>
        </div>
        {/* ── Logout Confirmation Modal ── */}
        {showLogoutConfirm && (
          <>
            <div
              style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 9999, backdropFilter: "blur(2px)" }}
              onClick={() => setShowLogoutConfirm(false)}
            />
            <div style={{
              position: "fixed", top: "50%", left: "50%",
              transform: "translate(-50%,-50%)",
              background: "#fff", borderRadius: 16,
              width: "100%", maxWidth: 360,
              padding: "32px 28px", zIndex: 10000,
              boxShadow: "0 24px 64px rgba(0,0,0,0.2)",
              textAlign: "center",
              animation: "logoutModalIn 0.18s ease",
            }}>
              {/* Icon */}
              <div style={{ width: 56, height: 56, background: "#fff4f4", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "1.6rem", color: "#dc2626" }}>
                <i className="ph ph-sign-out" />
              </div>
              <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#1a2e20", margin: "0 0 8px" }}>
                Confirm Logout
              </h3>
              <p style={{ fontSize: "0.83rem", color: "#6b7c6b", margin: "0 0 24px", lineHeight: 1.5 }}>
                Are you sure you want to logout?<br />You will need to sign in again to access the admin panel.
              </p>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  style={{ flex: 1, padding: "10px", border: "1.5px solid #dde5d9", borderRadius: 8, background: "#fff", fontSize: "0.85rem", fontWeight: 600, color: "#555", cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogout}
                  style={{ flex: 1, padding: "10px", border: "none", borderRadius: 8, background: "#dc2626", fontSize: "0.85rem", fontWeight: 600, color: "#fff", cursor: "pointer" }}
                >
                  Yes, Logout
                </button>
              </div>
            </div>
            <style>{`@keyframes logoutModalIn { from{opacity:0;transform:translate(-50%,-48%) scale(0.96)} to{opacity:1;transform:translate(-50%,-50%) scale(1)} }`}</style>
          </>
        )}
      </div>
    </HelmetProvider>
  );
}