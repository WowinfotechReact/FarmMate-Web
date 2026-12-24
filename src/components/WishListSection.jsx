"use client";
import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AddToWishListApi, GetWishlistApi } from "@/services/Wishlist/wishlistService";
import { AddToCartApi, UpdateCartApi, GetCartDetailsApi } from "@/services/Cart/cartService";
import { isUserLoggedIn } from "@/helper/userSession";

const WishListSection = () => {
  const router = useRouter();
  const [wishlistItems, setWishlistItems]   = useState([]);
  const [loading, setLoading]               = useState(true);
  const [removingId, setRemovingId]         = useState(null);
  const [toast, setToast]                   = useState(null);

  // cartMap: { [productKeyID]: { cartKeyID, quantity } }
  const [cartMap, setCartMap]               = useState({});
  const [cartLoadingId, setCartLoadingId]   = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Fetch wishlist ──
  const fetchWishlist = useCallback(async () => {
    setLoading(true);
    const { data, error } = await GetWishlistApi();
    if (data && (data.statusCode === 200 || data.statusCode === 201)) {
      const list = Array.isArray(data.responseData?.data) ? data.responseData.data
        : Array.isArray(data.responseData) ? data.responseData : [];
      setWishlistItems(list);
    } else {
      showToast(error || "Failed to load wishlist.", "error");
    }
    setLoading(false);
  }, []);

  // ── Fetch cart to pre-fill quantities ──
  const fetchCart = useCallback(async () => {
    const { data } = await GetCartDetailsApi();
    if (data) {
      const items = data.responseData?.data?.cartItems
        ?? data.responseData?.cartItems
        ?? data.responseData?.data
        ?? [];
      const map = {};
      items.forEach(ci => {
        const pkid = ci.ProductKeyID ?? ci.productKeyID;
        if (pkid) map[pkid] = {
          cartKeyID: ci.CartKeyID ?? ci.cartKeyID,
          quantity: Number(ci.Quantity ?? ci.quantity ?? 1),
        };
      });
      setCartMap(map);
    }
  }, []);

  useEffect(() => {
    if (!isUserLoggedIn()) {
      showToast("Please log in to view your wishlist.", "error");
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      router.push(`/login?redirect=${encodeURIComponent(currentUrl)}`);
      return;
    }
    fetchWishlist();
    fetchCart();
  }, [fetchWishlist, fetchCart]);

  // ── Remove from wishlist ──
  const handleRemove = async (item) => {
    const keyID = item.ProductKeyID ?? item.productKeyID;
    setRemovingId(keyID);
    setWishlistItems(prev => prev.filter(w => (w.ProductKeyID ?? w.productKeyID) !== keyID));
    const { data, error } = await AddToWishListApi({ productKeyID: keyID });
    if (data && (data.statusCode === 200 || data.statusCode === 201)) {
      showToast("Removed from wishlist.");
    } else {
      fetchWishlist();
      showToast(data?.errorMessage || error || "Failed to remove.", "error");
    }
    setRemovingId(null);
  };

  // ── Add to cart (first time) ──
  const handleAddToCart = async (item) => {
    const productKeyID     = item.ProductKeyID ?? item.productKeyID;
    const size             = item.ProductSizes?.[0];
    const productSizeKeyID = size?.ProductSizeKeyID ?? size?.productSizeKeyID;
    if (!productSizeKeyID) { showToast("No size available.", "error"); return; }
    setCartLoadingId(productKeyID);
    const { data, error } = await AddToCartApi({ productKeyID, productSizeKeyID, quantity: 1 });
    if (data && (data.statusCode === 200 || data.statusCode === 201)) {
      showToast("Added to cart!");
      await fetchCart(); // refresh cart map to show quantity controls
    } else {
      showToast(data?.errorMessage || error || "Failed to add to cart.", "error");
    }
    setCartLoadingId(null);
  };

  // ── Update quantity in cart ──
  const handleUpdateQty = async (item, delta) => {
    const productKeyID = item.ProductKeyID ?? item.productKeyID;
    const cartEntry    = cartMap[productKeyID];
    if (!cartEntry) return;

    const newQty = cartEntry.quantity + delta;

    // Optimistic update
    setCartMap(prev => ({
      ...prev,
      [productKeyID]: { ...cartEntry, quantity: Math.max(1, newQty) },
    }));

    if (newQty < 1) return;

    setCartLoadingId(productKeyID);
    const { data, error } = await UpdateCartApi({
      cartKeyID: cartEntry.cartKeyID,
      quantity: newQty,
    });
    if (!data || (data.statusCode !== 200 && data.statusCode !== 201)) {
      // Revert on failure
      setCartMap(prev => ({ ...prev, [productKeyID]: cartEntry }));
      showToast(data?.errorMessage || error || "Failed to update cart.", "error");
    } else {
      await fetchCart();
    }
    setCartLoadingId(null);
  };

  if (loading) {
    return (
      <section className="wishlist-wrapper">
        <div className="container">
          <div className="wl-table-card">
            <div className="wl-responsive">
              <table className="wl-table">
                <thead>
                  <tr>
                    <th>Sr. No.</th><th>Product Details</th><th>Price</th><th></th><th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i}><td colSpan={5}><div style={{ height: 20, background: "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)", backgroundSize: "200% 100%", animation: "wlShimmer 1.2s infinite", borderRadius: 6 }} /></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <style>{`@keyframes wlShimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      </section>
    );
  }

  return (
    <section className="wishlist-wrapper">
      <div className="container">

        {wishlistItems.length === 0 ? (
          <div className="text-center py-80">
            <i className="ph ph-heart" style={{ fontSize: "3rem", color: "#ccc" }} />
            <h5 className="mt-16 text-gray-400">Your wishlist is empty</h5>
            <Link href="/products" className="btn btn-main rounded-pill mt-24 px-32">Browse Products</Link>
          </div>
        ) : (
          <div className="wl-table-card">
            <div className="wl-responsive">
              <table className="wl-table">
                <thead>
                  <tr>
                    <th className="col-sr">Sr. No.</th>
                    <th className="col-info">Product Details</th>
                    <th className="col-price">Price</th>
                    <th className="col-btn"></th>
                    <th className="col-action text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {wishlistItems.map((item, index) => {
                    const productKeyID = item.ProductKeyID ?? item.productKeyID;
                    const title        = item.ProductName ?? "Product";
                    const imgSrc       = item.Images?.[0]?.image ?? "assets/images/thumbs/product (1).png";
                    const size         = item.ProductSizes?.[0];
                    const price        = Number(size?.Price ?? size?.price ?? 0);
                    const discount     = Number(size?.DiscountPercentage ?? size?.discountPercentage ?? 0);
                    const finalPrice   = Number(size?.FinalPrice ?? size?.finalPrice ?? (discount > 0 ? price - (price * discount / 100) : price));
                    const weight       = size ? `${size.ProductSize ?? ""} ${size.ProductUnit ?? ""}`.trim() : "";
                    const cartEntry    = cartMap[productKeyID];
                    const inCart       = !!cartEntry;
                    const isUpdating   = cartLoadingId === productKeyID;

                    return (
                      <tr key={productKeyID ?? index}>
                        {/* Sr No */}
                        <td className="text-center"><span>{index + 1}</span></td>

                        {/* Product */}
                        <td>
                          <div className="wl-product-box">
                            <Link href={`/product-details?id=${productKeyID}`} className="wl-thumb">
                              <img src={imgSrc} alt={title} onError={e => { e.target.src = "assets/images/thumbs/product (1).png"; }} />
                            </Link>
                            <div className="wl-content">
                              <h6><Link href={`/product-details?id=${productKeyID}`} className="wl-title">{title}</Link></h6>
                              {weight && <span style={{ fontSize: "0.78rem", color: "#888" }}>{weight}</span>}
                              {item.Category && <span style={{ fontSize: "0.72rem", color: "#aaa", display: "block" }}>{item.Category}</span>}
                            </div>
                          </div>
                        </td>

                        {/* Price */}
                        <td style={{ whiteSpace: "nowrap" }}>
                          <span className="wl-price-text">₹{finalPrice.toFixed(2)}</span>
                          {discount > 0 && (
                            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
                              <span style={{ fontSize: "0.78rem", color: "#aaa", textDecoration: "line-through" }}>₹{price.toFixed(2)}</span>
                              <span style={{ fontSize: "0.72rem", background: "#fef9c3", color: "#854d0e", padding: "1px 6px", borderRadius: 10, fontWeight: 700 }}>{discount}% off</span>
                            </div>
                          )}
                        </td>

                        {/* Add to Cart / Quantity stepper */}
                        <td className="text-end">
                          {inCart ? (
                            <div style={{ display: "inline-flex", alignItems: "center", border: "1.5px solid #1a5c38", borderRadius: 8, overflow: "hidden", opacity: isUpdating ? 0.6 : 1 }}>
                              <button
                                type="button"
                                onClick={() => handleUpdateQty(item, -1)}
                                disabled={isUpdating || cartEntry.quantity <= 1}
                                style={{ width: 34, height: 38, border: "none", background: "#f0f9f4", cursor: cartEntry.quantity <= 1 ? "not-allowed" : "pointer", fontSize: "1rem", color: "#1a5c38", display: "flex", alignItems: "center", justifyContent: "center", borderRight: "1px solid #c3e6d0" }}
                              >
                                <i className="ph ph-minus" />
                              </button>
                              <span style={{ minWidth: 36, textAlign: "center", fontWeight: 700, fontSize: "0.95rem", color: "#1a5c38", padding: "0 6px" }}>
                                {cartEntry.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleUpdateQty(item, 1)}
                                disabled={isUpdating}
                                style={{ width: 34, height: 38, border: "none", background: "#f0f9f4", cursor: "pointer", fontSize: "1rem", color: "#1a5c38", display: "flex", alignItems: "center", justifyContent: "center", borderLeft: "1px solid #c3e6d0" }}
                              >
                                <i className="ph ph-plus" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="wl-cart-btn"
                              onClick={() => handleAddToCart(item)}
                              disabled={isUpdating}
                            >
                              {isUpdating ? "Adding…" : <><span>Add to Cart</span> <i className="ph ph-shopping-cart" /></>}
                            </button>
                          )}
                        </td>

                        {/* Delete */}
                        <td className="text-end">
                          <button
                            type="button"
                            className="wl-delete-btn"
                            title="Remove from Wishlist"
                            onClick={() => handleRemove(item)}
                            disabled={removingId === productKeyID}
                          >
                            {removingId === productKeyID
                              ? <span style={{ fontSize: "0.7rem" }}>…</span>
                              : <i className="ph ph-trash" />}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 28, right: 28, zIndex: 9999,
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
        .wl-cart-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .wl-delete-btn:disabled { opacity: 0.4; cursor: not-allowed; }
      `}</style>
    </section>
  );
};

export default WishListSection;