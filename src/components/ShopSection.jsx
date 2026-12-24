"use client";
import React, { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ProductWebListApi } from "@/services/Product/productService";
import { AddToCartApi } from "@/services/Cart/cartService";
import { AddToWishListApi, GetWishlistApi } from "@/services/Wishlist/wishlistService";
import { isUserLoggedIn } from "@/helper/userSession";

const PAGE_SIZE = 12;

const ShopSectionContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const cropKeyID = searchParams.get("cropKeyID") || null;
  const categoryKeyID = searchParams.get("categoryKeyID") || null;
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [filterType, setFilterType] = useState("all");
  const [addingToCart, setAddingToCart] = useState(null);
  const [cartToast, setCartToast] = useState(null);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [wishlistLoadingId, setWishlistLoadingId] = useState(null);
  const [wishlistInitialized, setWishlistInitialized] = useState(false);

  // Modified showCartToast to optionally hide "View Cart" link
  const showCartToast = (msg, type = "success", showViewCart = true) => {
    setCartToast({ msg, type, showViewCart });
    setTimeout(() => setCartToast(null), 3000);
  };

  // Fetch wishlist to initialize state
  const fetchWishlist = useCallback(async () => {
    if (!isUserLoggedIn()) {
      setWishlistInitialized(true);
      return;
    }
    
    try {
      const response = await GetWishlistApi({
        pageNo: 0,
        pageSize: 1000,
        searchKeyword: ""
      });
      
      if (response?.data?.responseData?.data) {
        const wishlistData = response.data.responseData.data;
        const wishlistItems = Array.isArray(wishlistData) ? wishlistData : [];
        const ids = new Set(
          wishlistItems.map(item => item.productKeyID || item.ProductKeyID)
        );
        setWishlistIds(ids);
      }
    } catch (error) {
      console.error("Error fetching wishlist:", error);
    } finally {
      setWishlistInitialized(true);
    }
  }, []);

  // Fetch wishlist on component mount
  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  // Resume a pending "Add to Cart" action after the user logs in and is redirected back
  useEffect(() => {
    const tryResumePendingCartAction = async () => {
      const pending = sessionStorage.getItem("pendingCartAction");
      if (!pending || !isUserLoggedIn()) return;

      sessionStorage.removeItem("pendingCartAction"); // consume immediately, avoid re-firing

      let parsed;
      try {
        parsed = JSON.parse(pending);
      } catch {
        return;
      }

      const { productKeyID, productSizeKeyID, productName } = parsed;
      if (!productKeyID || !productSizeKeyID) return;

      try {
        setAddingToCart(productKeyID);
        const { data, error } = await AddToCartApi({
          productKeyID,
          productSizeKeyID,
          quantity: 1,
        });

        if (data && (data.statusCode === 200 || data.statusCode === 201)) {
          showCartToast(`${productName} added to cart successfully!`, "success", true);
        } else {
          showCartToast(data?.errorMessage || error || "Failed to add to cart.", "error");
        }
      } catch (err) {
        console.error("Error resuming cart action:", err);
        showCartToast("Something went wrong. Please try again.", "error");
      } finally {
        setAddingToCart(null);
      }
    };

    tryResumePendingCartAction();
  }, []); // run once on mount

  // Resume a pending "Add to Wishlist" action after the user logs in and is redirected back
  useEffect(() => {
    const tryResumePendingWishlistAction = async () => {
      if (!wishlistInitialized) return; // wait until wishlistIds has been fetched
      const pending = sessionStorage.getItem("pendingWishlistAction");
      if (!pending || !isUserLoggedIn()) return;

      sessionStorage.removeItem("pendingWishlistAction"); // consume immediately, avoid re-firing

      let parsed;
      try {
        parsed = JSON.parse(pending);
      } catch {
        return;
      }

      const { productKeyID, productName } = parsed;
      if (!productKeyID) return;

      setWishlistLoadingId(productKeyID);
      const isCurrentlyWishlisted = wishlistIds.has(productKeyID);

      // Optimistic toggle
      setWishlistIds(prev => {
        const next = new Set(prev);
        next.has(productKeyID) ? next.delete(productKeyID) : next.add(productKeyID);
        return next;
      });

      try {
        const { data, error } = await AddToWishListApi({ productKeyID });

        if (!data || (data.statusCode !== 200 && data.statusCode !== 201)) {
          // Revert on failure
          setWishlistIds(prev => {
            const next = new Set(prev);
            next.has(productKeyID) ? next.delete(productKeyID) : next.add(productKeyID);
            return next;
          });
          showCartToast(data?.errorMessage || error || "Failed to update wishlist.", "error", false);
        } else {
          showCartToast(
            !isCurrentlyWishlisted ? `${productName} added to wishlist! ❤️` : "Removed from wishlist.",
            "success",
            false
          );
        }
      } catch (err) {
        console.error("Error resuming wishlist action:", err);
        showCartToast("Something went wrong. Please try again.", "error", false);
      } finally {
        setWishlistLoadingId(null);
      }
    };

    tryResumePendingWishlistAction();
  }, [wishlistInitialized]); // run once wishlist state is ready

  const fetchProducts = useCallback(async (pageNo = 0, keyword = "", filter = "all", crop = null, category = null) => {
    setLoading(true);
    try {
      const { data } = await ProductWebListApi({
        pageNo,
        pageSize: PAGE_SIZE,
        searchKeyword: keyword,
      });
      if (data) {
        let list = Array.isArray(data.responseData?.data) ? data.responseData.data
          : Array.isArray(data.data) ? data.data
          : Array.isArray(data) ? data : [];
        
        // Apply filters
        if (filter === "seasonal") {
          list = list.filter(p => p.IsSeasonal === 1);
        } else if (filter === "trending") {
          list = list.filter(p => p.IsTrending === 1);
        } else if (filter === "bestseller") {
          list = list.filter(p => p.IsBestSeller === 1);
        }
        
        list = list.filter(p => p.Status === 1);

        // Filter by crop, if a cropKeyID was passed in via the URL
        if (crop != null) {
          list = list.filter(
            (p) => String(p.CropKeyID ?? p.cropKeyID) === String(crop)
          );
        }

        // Filter by category, if a categoryKeyID was passed in via the URL
        if (category != null) {
          list = list.filter(
            (p) => String(p.CategoryKeyID ?? p.categoryKeyID) === String(category)
          );
        }
        
        // Show single product per size - take only the first size
        const expandedList = [];
        list.forEach(product => {
          if (product.ProductSizes && product.ProductSizes.length > 0) {
            // Only take the first size (or you can show the smallest size)
            const firstSize = product.ProductSizes[0];
            const price = Number(firstSize?.price ?? 0);
            const discountPercentage = Number(firstSize?.discountPercentage ?? 0);
            const finalUnitPrice = discountPercentage > 0
              ? price - (price * discountPercentage / 100)
              : price;

            expandedList.push({
              ...product,
              selectedSizeIndex: 0,
              selectedSize: {
                ...firstSize,
                finalPrice: finalUnitPrice,
                displayPrice: finalUnitPrice.toFixed(2),
              },
              uniqueKey: `${product.ProductKeyID}`,
            });
          } else {
            // Products without sizes
            expandedList.push({
              ...product,
              selectedSizeIndex: 0,
              selectedSize: null,
              uniqueKey: `${product.ProductKeyID}`
            });
          }
        });
        
        setProducts(expandedList);
        setTotalCount(expandedList.length);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts([]);
      setTotalCount(0);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchProducts(0, search, filterType, cropKeyID, categoryKeyID);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchProducts, filterType, cropKeyID, categoryKeyID]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      fetchProducts(0, search, filterType, cropKeyID, categoryKeyID);
    }, 400);
    return () => clearTimeout(t);
  }, [search, fetchProducts, filterType, cropKeyID, categoryKeyID]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const handlePageChange = (newPage) => {
    setPage(newPage);
    fetchProducts(newPage - 1, search, filterType, cropKeyID, categoryKeyID);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const formatPrice = (val) => val != null ? `₹${Number(val).toLocaleString("en-IN", { minimumFractionDigits: 2 })}` : null;

  // Updated handleAddToCart to match NewArrivalOne functionality
  const handleAddToCart = async (product, size, e) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent navigation to product details
    
    // Check if user is logged in using the helper function
    if (!isUserLoggedIn()) {
      // Save what the user was trying to do so we can resume after login
      sessionStorage.setItem(
        "pendingCartAction",
        JSON.stringify({
          productKeyID: product.ProductKeyID,
          productSizeKeyID: size?.productSizeKeyID ?? null,
          productName: product.ProductName,
        })
      );
      showCartToast("Please log in to add items to your cart.", "error");
      const currentUrl = window.location.pathname + window.location.search;
      router.push(`/login?redirect=${encodeURIComponent(currentUrl)}`);
      return;
    }

    if (!size) {
      showCartToast("Product size not available", "error");
      return;
    }

    try {
      setAddingToCart(product.ProductKeyID);
      const { data, error } = await AddToCartApi({
        productKeyID: product.ProductKeyID,
        productSizeKeyID: size.productSizeKeyID,
        quantity: 1,
      });

      if (data && (data.statusCode === 200 || data.statusCode === 201)) {
        showCartToast(`${product.ProductName} added to cart successfully!`, "success", true);
      } else {
        showCartToast(data?.errorMessage || error || "Failed to add to cart.", "error");
      }
    } catch (err) {
      console.error("Error adding to cart:", err);
      showCartToast("Something went wrong. Please try again.", "error");
    } finally {
      setAddingToCart(null);
    }
  };

  const handleProductClick = (productKeyID) => {
    router.push(`/product-details?id=${productKeyID}`);
  };

  const handleWishlist = async (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isUserLoggedIn()) {
      sessionStorage.setItem(
        "pendingWishlistAction",
        JSON.stringify({
          productKeyID: product.ProductKeyID,
          productName: product.ProductName,
        })
      );
      showCartToast("Please log in to add items to your wishlist.", "error");
      const currentUrl = window.location.pathname + window.location.search;
      router.push(`/login?redirect=${encodeURIComponent(currentUrl)}`);
      return;
    }
    const keyID = product.ProductKeyID;
    setWishlistLoadingId(keyID);
    
    // Check current state before optimistic update
    const isCurrentlyWishlisted = wishlistIds.has(keyID);
    
    // Optimistic toggle
    setWishlistIds(prev => {
      const next = new Set(prev);
      next.has(keyID) ? next.delete(keyID) : next.add(keyID);
      return next;
    });
    
    const { data, error } = await AddToWishListApi({ productKeyID: keyID });
    
    if (!data || (data.statusCode !== 200 && data.statusCode !== 201)) {
      // Revert on failure
      setWishlistIds(prev => {
        const next = new Set(prev);
        next.has(keyID) ? next.delete(keyID) : next.add(keyID);
        return next;
      });
      // Hide "View Cart" for wishlist errors
      showCartToast(data?.errorMessage || error || "Failed to update wishlist.", "error", false);
    } else {
      // Hide "View Cart" for wishlist success
      showCartToast(
        !isCurrentlyWishlisted ? "Added to wishlist! ❤️" : "Removed from wishlist.",
        "success",
        false
      );
    }
    setWishlistLoadingId(null);
  };

  const SkeletonCard = () => (
    <div className="col-xl-3 col-md-6 col-sm-6 col-12">
      <div className="agri-premium-card">
        <div className="card-img-wrapper" style={{
          background: "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)",
          backgroundSize: "200% 100%",
          animation: "shimmer 1.2s infinite",
          height: "250px",
        }} />
        <div className="card-info-box">
          <div style={{ height: 12, background: "#e4ede8", borderRadius: 6, width: "40%", marginBottom: 8 }} />
          <div style={{ height: 16, background: "#e4ede8", borderRadius: 6, width: "80%", marginBottom: 12 }} />
          <div style={{ height: 14, background: "#e4ede8", borderRadius: 6, width: "50%", marginBottom: 8 }} />
          <div style={{ height: 36, background: "#e4ede8", borderRadius: 6, width: "100%" }} />
        </div>
      </div>
    </div>
  );

  return (
    <section className="shop py-80 position-relative">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-12">

            {/* Toolbar with Filter Dropdown */}
            <div className="flex-between gap-16 flex-wrap mb-40">
              <span className="text-gray-900 fw-medium">
                {loading ? "Loading products…" : `Showing ${Math.min((page - 1) * PAGE_SIZE + 1, totalCount)}–${Math.min(page * PAGE_SIZE, totalCount)} of ${totalCount} products`}
              </span>
              <div className="position-relative flex-align gap-16 flex-wrap">
                {/* Filter Dropdown */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#fff", border: "1.5px solid #dde5d9", borderRadius: 8, padding: "8px 14px" }}>
                  <i className="ph ph-funnel" style={{ color: "#555" }} />
                  <select
                    value={filterType}
                    onChange={e => setFilterType(e.target.value)}
                    style={{ 
                      border: "none", 
                      outline: "none", 
                      fontSize: "0.85rem", 
                      color: "#333", 
                      background: "none",
                      cursor: "pointer",
                      padding: "4px 0"
                    }}
                  >
                    <option value="all">All Products</option>
                    <option value="seasonal">Seasonal</option>
                    <option value="trending">Trending</option>
                    <option value="bestseller">Best Seller</option>
                  </select>
                </div>

                {/* Search */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#fff", border: "1.5px solid #dde5d9", borderRadius: 8, padding: "8px 14px" }}>
                  <i className="ph ph-magnifying-glass" style={{ color: "#aaa" }} />
                  <input
                    type="text"
                    placeholder="Search products…"
                    value={search}
                    onChange={e => setSearch(e.target.value.replace(/^\s+/, ''))}
                    style={{ border: "none", outline: "none", fontSize: "0.85rem", color: "#333", background: "none", width: 180 }}
                  />
                </div>
              </div>
            </div>

            {/* Product Grid */}
            <div className="row g-4 mb-40">
              {loading ? (
                Array.from({ length: PAGE_SIZE }).map((_, i) => <SkeletonCard key={i} />)
              ) : products.length === 0 ? (
                <div className="col-12 text-center py-5">
                  <i className="ph ph-plant" style={{ fontSize: "3rem", color: "#ccc", display: "block", marginBottom: 12 }} />
                  <p style={{ color: "#aaa" }}>
                    {cropKeyID
                      ? "No products available for this crop right now."
                      : categoryKeyID
                      ? "No products available for this category right now."
                      : `No products found${search ? ` for "${search}"` : ""}.`}
                  </p>
                </div>
              ) : products.map((product) => {
                const imgSrc = product.Images?.[0] ?? "assets/images/thumbs/product (1).png";
                const size = product.selectedSize;
                const hasSize = size !== null;
                const isAddingToCart = addingToCart === product.ProductKeyID;
                const isWishlisted = wishlistIds.has(product.ProductKeyID);
                const isWishlistLoading = wishlistLoadingId === product.ProductKeyID;

                return (
                  <div key={product.uniqueKey} className="col-xl-3 col-md-6 col-sm-6 col-12">
                    <div 
                      className="agri-premium-card"
                      onClick={() => handleProductClick(product.ProductKeyID)}
                      style={{ cursor: "pointer" }}
                    >

                      {/* Image */}
                      <div className="card-img-wrapper" style={{ position: "relative" }}>
                        <div className="d-flex flex-center h-100 w-100">
                          <img
                            src={imgSrc}
                            alt={product.ProductName}
                            onError={e => { e.target.src = "assets/images/thumbs/product (1).png"; }}
                            style={{ width: "100%", height: "250px", objectFit: "contain", padding: "16px" }}
                          />
                        </div>
                        {/* Wishlist heart button */}
                        <button
                          type="button"
                          onClick={(e) => handleWishlist(product, e)}
                          disabled={isWishlistLoading || !wishlistInitialized}
                          style={{
                            position: "absolute", top: 10, right: 10,
                            width: 34, height: 34,
                            borderRadius: "50%",
                            border: "none",
                            background: isWishlisted ? "#fee2e2" : "rgba(255,255,255,0.9)",
                            color: isWishlisted ? "#dc2626" : "#888",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            cursor: (isWishlistLoading || !wishlistInitialized) ? "not-allowed" : "pointer",
                            fontSize: "1rem",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                            transition: "all 0.2s",
                            zIndex: 2,
                            opacity: isWishlistLoading ? 0.5 : 1,
                          }}
                          title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                        >
                          {isWishlistLoading ? (
                            <span style={{
                              width: 16,
                              height: 16,
                              border: '2px solid currentColor',
                              borderTopColor: 'transparent',
                              borderRadius: '50%',
                              display: 'inline-block',
                              animation: 'spin 0.7s linear infinite'
                            }} />
                          ) : (
                            <i className={isWishlisted ? "ph-fill ph-heart" : "ph ph-heart"} />
                          )}
                        </button>
                      </div>

                      {/* Info Box */}
                      <div className="card-info-box">

                        {/* Category tag */}
                        {product.Category && (
                          <span className="weight-tag" style={{ 
                            display: "inline-block",
                            background: "#f0f4f0",
                            padding: "2px 12px",
                            borderRadius: "20px",
                            fontSize: "0.7rem",
                            color: "#1a5c38",
                            fontWeight: 600,
                            marginBottom: "8px",
                            alignSelf: "flex-start"
                          }}>
                            {product.Category}
                          </span>
                        )}

                        {/* Product Title */}
                        <h6 className="agri-product-title" style={{ 
                          fontSize: "0.95rem",
                          fontWeight: 600,
                          marginBottom: "4px",
                          lineHeight: 1.3,
                          minHeight: "40px",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden"
                        }}>
                          <span style={{ color: "#1a1a1a", textDecoration: "none" }}>
                            {product.ProductName}
                          </span>
                        </h6>

                        {/* Size */}
                        {hasSize && (
                          <div style={{ 
                            fontSize: "0.85rem", 
                            color: "#555",
                            marginBottom: "8px",
                            fontWeight: 500,
                            minHeight: "24px"
                          }}>
                            {size.productSize} {size.productUnit}
                          </div>
                        )}

                        {/* Price and Discount */}
                        {hasSize ? (
                          <div style={{ 
                            marginBottom: "12px",
                            minHeight: "60px"
                          }}>
                            <div style={{ 
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              flexWrap: "wrap"
                            }}>
                              <span style={{ 
                                fontSize: "1.1rem",
                                fontWeight: 700,
                                color: "#1a5c38"
                              }}>
                                {formatPrice(size.displayPrice || size.finalPrice)}/-
                              </span>
                              {Number(size.discountPercentage) > 0 && (
                                <span style={{ 
                                  fontSize: "0.85rem",
                                  textDecoration: "line-through",
                                  color: "#999"
                                }}>
                                  {formatPrice(size.price)}
                                </span>
                              )}
                            </div>
                            {Number(size.discountPercentage) > 0 && (
                              <div style={{ marginTop: "4px" }}>
                                <span style={{
                                  display: "inline-block",
                                  padding: "2px 10px",
                                  borderRadius: "20px",
                                  background: "#fef9c3",
                                  color: "#854d0e",
                                  fontSize: "0.75rem",
                                  fontWeight: 700
                                }}>
                                  {Number(size.discountPercentage).toFixed(0)}% off
                                </span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div style={{ marginBottom: "12px", minHeight: "60px" }}>
                            <span style={{ fontSize: "0.85rem", color: "#888" }}>Price on request</span>
                          </div>
                        )}

                        {/* Stock Status */}
                        {hasSize && size.quantity !== undefined && (
                          <div style={{
                            fontSize: "0.75rem",
                            color: size.quantity > 0 ? "#1a5c38" : "#dc3545",
                            fontWeight: 600,
                            marginBottom: "10px",
                            minHeight: "20px"
                          }}>
                            {size.quantity > 0 ? `In Stock (${size.quantity})` : "Out of Stock"}
                          </div>
                        )}

                        {/* Add to Cart - Uniform button for all cards */}
                        <button 
                          type="button" 
                          className="btn-add-agri-cart"
                          onClick={(e) => handleAddToCart(product, size, e)}
                          disabled={isAddingToCart || (hasSize && size.quantity === 0)}
                          style={{
                            width: "100%",
                            padding: "12px",
                            background: (hasSize && size.quantity === 0) ? "#ccc" : (isAddingToCart ? "#5a9e72" : "#1a5c38"),
                            color: "#fff",
                            border: "none",
                            borderRadius: "8px",
                            fontWeight: 600,
                            cursor: (hasSize && size.quantity === 0) ? "not-allowed" : "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "8px",
                            transition: "all 0.2s",
                            opacity: (hasSize && size.quantity === 0) ? 0.6 : 1,
                            marginTop: "auto",
                            height: "44px",
                            fontSize: "0.95rem"
                          }}
                        >
                          {isAddingToCart ? (
                            <>
                              <span style={{
                                width: 18,
                                height: 18,
                                border: '2px solid rgba(255,255,255,0.4)',
                                borderTopColor: '#fff',
                                borderRadius: '50%',
                                display: 'inline-block',
                                animation: 'spin 0.7s linear infinite'
                              }} />
                              Adding...
                            </>
                          ) : (
                            <>
                              <span>{hasSize && size.quantity === 0 ? "Out of Stock" : "Add to Cart"}</span>
                              {hasSize && size.quantity > 0 && <i className="ph-bold ph-shopping-cart" />}
                            </>
                          )}
                        </button>

                      </div>

                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <ul className="pagination flex-center flex-wrap gap-16">
                <li className="page-item">
                  <button
                    className="page-link h-61 w-61 flex-center text-xxl rounded-8 fw-medium border border-gray-100 text-gray-600"
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page <= 1}
                    style={{ opacity: page <= 1 ? 0.4 : 1, cursor: page <= 1 ? "not-allowed" : "pointer" }}
                  >
                    <i className="ph-bold ph-arrow-left" />
                  </button>
                </li>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                  <li key={n} className={`page-item${n === page ? " active" : ""}`}>
                    <button
                      className={`page-link h-61 w-61 flex-center text-md rounded-8 fw-medium ${n === page ? "border-transparent bg-agri text-white" : "border border-gray-100 text-gray-600"}`}
                      onClick={() => handlePageChange(n)}
                    >
                      {String(n).padStart(2, "0")}
                    </button>
                  </li>
                ))}
                <li className="page-item">
                  <button
                    className="page-link h-61 w-61 flex-center text-xxl rounded-8 fw-medium border border-gray-100 text-gray-600"
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page >= totalPages}
                    style={{ opacity: page >= totalPages ? 0.4 : 1, cursor: page >= totalPages ? "not-allowed" : "pointer" }}
                  >
                    <i className="ph-bold ph-arrow-right" />
                  </button>
                </li>
              </ul>
            )}

          </div>
        </div>
      </div>

      {/* Cart toast notification - Updated to conditionally show View Cart link */}
      {cartToast && (
        <div style={{
          position: 'fixed',
          bottom: 28,
          right: 28,
          zIndex: 9999,
          background: cartToast.type === 'success' ? '#1a5c38' : '#dc2626',
          color: '#fff',
          padding: '12px 20px',
          borderRadius: 12,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontSize: '0.85rem',
          fontWeight: 600,
          boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
        }}>
          <i className={`ph ${cartToast.type === 'success' ? 'ph-check-circle' : 'ph-warning-circle'}`} />
          {cartToast.msg}
          {cartToast.type === 'success' && cartToast.showViewCart && (
            <Link href="/cart" style={{ color: '#fff', marginLeft: 8, textDecoration: 'underline', fontSize: '0.8rem' }}>
              View Cart
            </Link>
          )}
        </div>
      )}

      <style>{`
        @keyframes shimmer { 
          0% { background-position: 200% 0; } 
          100% { background-position: -200% 0; } 
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .agri-premium-card {
          background: #fff;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
          transition: all 0.3s ease;
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .agri-premium-card:hover {
          box-shadow: 0 8px 24px rgba(0,0,0,0.1);
          transform: translateY(-4px);
        }

        .card-img-wrapper {
          position: relative;
          overflow: hidden;
          background: #f8faf8;
          height: 250px;
          flex-shrink: 0;
        }

        .card-img-wrapper img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          transition: transform 0.3s ease;
        }

        .agri-premium-card:hover .card-img-wrapper img {
          transform: scale(1.05);
        }

        .card-info-box {
          padding: 16px;
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .btn-add-agri-cart:hover:not(:disabled) {
          background: #0f4026 !important;
          transform: scale(1.02);
        }

        /* Ensure all cards have the same height */
        .col-xl-3.col-md-6.col-sm-6.col-12 {
          display: flex;
        }

        .col-xl-3.col-md-6.col-sm-6.col-12 > div {
          width: 100%;
        }

        @media (max-width: 768px) {
          .card-img-wrapper {
            height: 200px;
          }
        }
      `}</style>
    </section>
  );
};

export default function ShopSection() {
  return (
    <Suspense fallback={<div style={{ minHeight: 400 }} />}>
      <ShopSectionContent />
    </Suspense>
  );
}