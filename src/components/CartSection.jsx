"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { GetCartDetailsApi, UpdateCartApi } from "@/services/Cart/cartService";
import { isUserLoggedIn } from "@/helper/userSession";

const CartSection = () => {
  const [items, setItems] = useState([]);
  const [cartSummary, setCartSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Fetch cart from API ──
  const fetchCart = useCallback(async () => {
    // setLoading(true);
    const { data, error } = await GetCartDetailsApi();
    if (data) {
      // Response: data.responseData.data.cartItems + data.responseData.data.cartSummary
      const inner = data.responseData?.data ?? data.data ?? {};
      const list = Array.isArray(inner.cartItems) ? inner.cartItems
        : Array.isArray(inner) ? inner : [];
      const summary = inner.cartSummary ?? {};
      setItems(list);
      setCartSummary(summary);
    } else {
      showToast(error || "Failed to load cart.", "error");
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  // ── Update quantity via API ──
  const handleQuantityChange = async (item, newQty) => {
    if (newQty < 1) return;
    const cartKeyID = item.cartKeyID;
    setUpdatingId(cartKeyID);
    setItems(prev => prev.map(i => i.cartKeyID === cartKeyID ? { ...i, quantity: newQty } : i));
    const { data, error } = await UpdateCartApi({ cartKeyID, quantity: newQty });
    if (data) {
      fetchCart(); // refresh prices and summary from API
    } else {
      showToast(error || "Failed to update quantity.", "error");
      fetchCart(); // revert on failure
    }
    setUpdatingId(null);
  };

  // ── Remove = update qty to 0 ──
  const handleRemoveItem = async (item) => {
    const cartKeyID = item.cartKeyID;
    setUpdatingId(cartKeyID);
    const { data, error } = await UpdateCartApi({ cartKeyID, quantity: 0 });
    if (data) {
      showToast("Item removed from cart.");
      fetchCart(); // refresh cart and summary
    } else {
      showToast(error || "Failed to remove item.", "error");
    }
    setUpdatingId(null);
  };

  // ── Helpers — confirmed camelCase field names from API ──
  const getQty       = (item) => item.quantity      ?? 1;
  const getPrice     = (item) => Number(item.finalUnitPrice ?? item.price ?? 0);
  const getName      = (item) => item.productName   ?? "Product";
  const getImage     = (item) => item.productImage  ?? "assets/images/thumbs/product (1).png";
  const getKeyID     = (item) => item.cartKeyID;
  const getProdKeyID = (item) => item.productKeyID  ?? "";
  const getSize      = (item) => item.productSize   ?? "";
  const getUnit      = (item) => item.productUnit   ?? "";
  const getSubTotal  = (item) => Number(item.subTotal ?? (getPrice(item) * getQty(item)));

  // ── Calculate subtotal and estimated total from items ──
  const calculatedSubtotal = items.reduce((acc, item) => acc + (getPrice(item) * getQty(item)), 0);
  
  // Use API values or fallback to calculated values
  const subtotal = cartSummary.subTotal ?? calculatedSubtotal;
  const totalItemsCount = cartSummary.totalItems ?? items.reduce((sum, item) => sum + getQty(item), 0);
  const couponDiscount = cartSummary.couponDiscount ?? 0;
  const shippingCharge = cartSummary.shippingCharge ?? 0;
  const gstAmount = cartSummary.gstAmount ?? 0;

  // Calculate estimated total properly
  const estimatedTotal = (cartSummary.estimatedTotal ?? (subtotal - couponDiscount + shippingCharge + gstAmount));

  // ── Skeleton ──
  if (loading) {
    return (
      <section className="cart-wrapper">
        <div className="container">
          <div className="row-grid">
            <div className="cart-main-content">
              <div className="cart-table-card">
                {[1, 2, 3].map(i => (
                  <div key={i} style={{ display: "flex", gap: 16, padding: "20px 16px", borderBottom: "1px solid #f0f4f0" }}>
                    <div style={{ width: 64, height: 64, borderRadius: 8, background: "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.2s infinite", flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ height: 14, background: "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.2s infinite", borderRadius: 6, marginBottom: 8, width: "60%" }} />
                      <div style={{ height: 12, background: "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.2s infinite", borderRadius: 6, width: "30%" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      </section>
    );
  }

  // ── Empty cart state - clean centered design without table ──
  if (items.length === 0) {
    return (
      <section className="cart-wrapper" style={{ minHeight: "60vh", display: "flex", alignItems: "center" }}>
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12 col-md-8 col-lg-6 text-center">
              <div className="empty-cart-wrapper" style={{ padding: "40px 20px" }}>
                <div style={{ 
                  width: 120, 
                  height: 120, 
                  borderRadius: "50%", 
                  background: "#f5f7f5", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center",
                  margin: "0 auto 24px"
                }}>
                  <i className="ph ph-shopping-cart" style={{ fontSize: "3.5rem", color: "#b0c4b0" }} />
                </div>
                <h3 style={{ color: "#1a2b1a", fontWeight: 600, marginBottom: 12, fontSize: "1.6rem" }}>
                  Your cart is empty
                </h3>
                <p style={{ color: "#7a8f7a", fontSize: "1rem", marginBottom: 28, maxWidth: 400, marginLeft: "auto", marginRight: "auto" }}>
                  Looks like you haven't added any items to your cart yet. Start exploring our products!
                </p>
                <Link href="/products" className="btn btn-main rounded-pill px-32 py-12" style={{ fontSize: "1rem" }}>
                  Start Shopping <i className="ph ph-arrow-right ms-2" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-wrapper">
      <div className="container">
        <div
          className="row-grid"
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "24px",
            flexWrap: "wrap",
          }}
        >

          {/* Left: Cart Items Table */}
          <div className="cart-main-content" style={{ flex: "1 1 520px", minWidth: 0 }}>
            <div className="cart-table-card">
              <div className="table-responsive">
                <table className="cart-table" style={{ minWidth: "520px", width: "100%" }}>
                  <thead>
                    <tr>
                      <th className="col-prod" style={{ whiteSpace: "nowrap" }}>Product Details</th>
                      <th className="col-price" style={{ whiteSpace: "nowrap" }}>Price</th>
                      <th className="col-qty" style={{ whiteSpace: "nowrap" }}>Quantity</th>
                      <th className="col-sub" style={{ whiteSpace: "nowrap" }}>Subtotal</th>
                      <th className="col-del text-end" style={{ whiteSpace: "nowrap" }}>Remove</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => {
                      const keyID = getKeyID(item);
                      const isUpdating = updatingId === keyID;

                      return (
                        <tr key={keyID ?? index} style={{ opacity: isUpdating ? 0.5 : 1, transition: "opacity 0.2s" }}>
                          <td>
                            <div className="cart-product-box" style={{ minWidth: "260px" }}>
                              <Link href={`/product-details?id=${getProdKeyID(item)}`} className="cart-thumb" style={{ flexShrink: 0 }}>
                                <img
                                  src={getImage(item)}
                                  alt={getName(item)}
                                  onError={e => { e.target.src = "assets/images/thumbs/product (1).png"; }}
                                />
                              </Link>
                              <div className="cart-content" style={{ minWidth: 0, maxWidth: "180px" }}>
                                <h6 style={{ overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                                  <Link href={`/product-details?id=${getProdKeyID(item)}`} className="cart-title" title={getName(item)}>
                                    {getName(item)}
                                  </Link>
                                </h6>
                                {(getSize(item) || getUnit(item)) && (
                                  <span style={{ fontSize: "0.78rem", color: "#888", whiteSpace: "nowrap" }}>
                                    {getSize(item)} {getUnit(item)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="cart-price-text" style={{ whiteSpace: "nowrap" }}>
                              ₹{getPrice(item).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                            </span>
                          </td>

                          <td className="py-4">
                            <div className="cart-qty-wrapper d-flex justify-content-center">
                              <div
                                className="d-flex align-items-center justify-content-between border rounded-pill bg-white px-2"
                                style={{ width: "110px", height: "38px", borderColor: "#cccccc", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}
                              >
                                <button
                                  type="button"
                                  className="btn p-0 d-flex align-items-center justify-content-center"
                                  onClick={() => handleQuantityChange(item, getQty(item) - 1)}
                                  disabled={isUpdating || getQty(item) <= 1}
                                  style={{ width: "28px", height: "28px", background: "#f3f4f6", border: "none", borderRadius: "50%", cursor: "pointer" }}
                                >
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="3" strokeLinecap="round">
                                    <line x1="5" y1="12" x2="19" y2="12" />
                                  </svg>
                                </button>
                                <span className="fw-bold text-dark text-center" style={{ flex: 1, fontSize: "14px", userSelect: "none" }}>
                                  {getQty(item)}
                                </span>
                                <button
                                  type="button"
                                  className="btn p-0 d-flex align-items-center justify-content-center"
                                  onClick={() => handleQuantityChange(item, getQty(item) + 1)}
                                  disabled={isUpdating}
                                  style={{ width: "28px", height: "28px", background: "#f3f4f6", border: "none", borderRadius: "50%", cursor: "pointer" }}
                                >
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="3" strokeLinecap="round">
                                    <line x1="12" y1="5" x2="12" y2="19" />
                                    <line x1="5" y1="12" x2="19" y2="12" />
                                  </svg>
                                </button>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="cart-subtotal-text" style={{ whiteSpace: "nowrap" }}>
                              ₹{(getPrice(item) * getQty(item)).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                            </span>
                          </td>

                          <td className="text-end">
                            <button
                              type="button"
                              className="cart-icon-del-btn"
                              title="Remove Item"
                              onClick={() => handleRemoveItem(item)}
                              disabled={isUpdating}
                            >
                              <i className="ph ph-trash" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div
            className="cart-sidebar-content"
            style={{
              flex: "0 0 320px",
              width: "320px",
              maxWidth: "100%",
              boxSizing: "border-box",
            }}
          >
            <div
              className="summary-card"
              style={{
                width: "100%",
                boxSizing: "border-box",
                overflow: "hidden",
                wordBreak: "normal",
                overflowWrap: "normal",
              }}
            >
              <h5 className="summary-title">Order Summary</h5>

              <div className="summary-details">
                <div className="summary-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                  <span className="label" style={{ flex: "1 1 auto", minWidth: 0, wordBreak: "normal", overflowWrap: "normal" }}>Subtotal ({totalItemsCount} items)</span>
                  <span
                    className="value"
                    style={{ whiteSpace: "nowrap", flexShrink: 0 }}
                  >
                    ₹{Number(subtotal).toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
                {couponDiscount > 0 && (
                  <div className="summary-row text-discount" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                    <span className="label" style={{ flex: "1 1 auto", minWidth: 0, wordBreak: "normal", overflowWrap: "normal" }}>Coupon Discount</span>
                    <span className="value" style={{ whiteSpace: "nowrap", flexShrink: 0 }}>-₹{Number(couponDiscount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  </div>
                )}
                <div className="summary-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                  <span className="label" style={{ flex: "1 1 auto", minWidth: 0, wordBreak: "normal", overflowWrap: "normal" }}>Shipping Charge</span>
                  <span className="value delivery-free" style={{ whiteSpace: "nowrap", flexShrink: 0 }}>{shippingCharge > 0 ? `₹${Number(shippingCharge).toLocaleString("en-IN", { minimumFractionDigits: 2 })}` : "Free Shipping"}</span>
                </div>
                {gstAmount > 0 && (
                  <div className="summary-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                    <span className="label" style={{ flex: "1 1 auto", minWidth: 0, wordBreak: "normal", overflowWrap: "normal" }}>GST</span>
                    <span className="value" style={{ whiteSpace: "nowrap", flexShrink: 0 }}>₹{Number(gstAmount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  </div>
                )}
              </div>

              <div className="total-box mb-10">
                <div className="summary-row border-none m-0" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                  <span className="total-label" style={{ flex: "1 1 auto", minWidth: 0, wordBreak: "normal", overflowWrap: "normal" }}>Estimated Total</span>
                  <span
                    className="total-value"
                    style={{ whiteSpace: "nowrap", flexShrink: 0 }}
                  >
                    ₹{Number(estimatedTotal).toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>

              <Link href="/checkout" className="checkout-btn">
                Proceed To Checkout <i className="ph ph-arrow-right" />
              </Link>

              <div className="secure-checkout-badge">
                <i className="ph ph-shield-check" /> 100% Secure Checkout Guaranteed
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 28, right: 28, zIndex: 9999,
          background: toast.type === "success" ? "#1a5c38" : "#dc2626",
          color: "#fff", padding: "12px 20px", borderRadius: 12,
          display: "flex", alignItems: "center", gap: 10,
          fontSize: "0.85rem", fontWeight: 600,
          boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
        }}>
          <i className={`ph ${toast.type === "success" ? "ph-check-circle" : "ph-warning-circle"}`} />
          {toast.msg}
        </div>
      )}

      <style>{`
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
      `}</style>
    </section>
  );
};

export default CartSection;