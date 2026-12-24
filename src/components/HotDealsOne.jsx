"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Slider from "react-slick";
import { ProductWebListApi } from "@/services/Product/productService";
import { AddToCartApi } from "@/services/Cart/cartService";
import { isUserLoggedIn } from "@/helper/userSession";

// Arrow Components (identical to OrganicOne)
function SampleNextArrow(props) {
  const { className, onClick } = props;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${className} bs-old-arrow bs-old-next flex-center`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="9 18 15 12 9 6"></polyline>
      </svg>
    </button>
  );
}

function SamplePrevArrow(props) {
  const { className, onClick } = props;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${className} bs-old-arrow bs-old-prev flex-center`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="15 18 9 12 15 6"></polyline>
      </svg>
    </button>
  );
}

const PENDING_CART_KEY = "pdPendingAction";

const HotDealsOne = () => {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(null);
  const [cartToast, setCartToast] = useState(null);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const showCartToast = (msg, type = "success") => {
    setCartToast({ msg, type });
    setTimeout(() => setCartToast(null), 3000);
  };

  useEffect(() => {
    const loadCountdown = async () => {
      const { getCountdown } = await import("../helper/Countdown");
      if (typeof getCountdown === "function") {
        setTimeLeft(getCountdown());
      }
    };
    loadCountdown();
    const interval = setInterval(() => {
      loadCountdown();
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Fetch seasonal products
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await ProductWebListApi({
        pageNo: 0,
        pageSize: 100,
        searchKeyword: "",
        isSeasonal: 1,
        isTrending: null,
        isBestSeller: null
      });

      const apiProducts = response?.data?.responseData?.data || [];

      const seasonalProducts = apiProducts
        .filter((item) => item.IsSeasonal === 1)
        .map((item) => {
          const size = item.ProductSizes?.[0];
          const price = Number(size?.price ?? 0);
          const discountPercentage = Number(size?.discountPercentage ?? 0);
          const finalUnitPrice = discountPercentage > 0
            ? price - (price * discountPercentage / 100)
            : price;

          return {
            id: item.ProductID,
            keyId: item.ProductKeyID,
            title: item.ProductName,
            category: item.Category || "",
            weight: size
              ? `${size.productSize} ${size.productUnit}`
              : "N/A",
            price: finalUnitPrice.toFixed(2),
            oldPrice: price > 0 ? price.toFixed(2) : null,
            discount: discountPercentage > 0 ? `${discountPercentage}% OFF` : "",
            imgSrc:
              item.Images?.[0] ||
              "/assets/images/thumbs/products12 (1).png",
            productSizeKeyID: size?.productSizeKeyID || null,
          };
        });

      setProducts(seasonalProducts);
    } catch (error) {
      console.error("Error fetching seasonal products:", error);
      showCartToast("Failed to load seasonal products", "error");
    } finally {
      setLoading(false);
    }
  };

  // Resume a pending add-to-cart action that was interrupted by a login redirect
  useEffect(() => {
    if (loading || !isUserLoggedIn()) return;
    let pending;
    try {
      const raw = sessionStorage.getItem(PENDING_CART_KEY);
      if (!raw) return;
      pending = JSON.parse(raw);
    } catch (err) {
      sessionStorage.removeItem(PENDING_CART_KEY);
      return;
    }
    if (!pending || pending.type !== "cart") return;
    sessionStorage.removeItem(PENDING_CART_KEY);
    handleAddToCart(pending.productKeyID, pending.productSizeKeyID, null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  const handleProductClick = (productKeyID) => {
    router.push(`/product-details?id=${productKeyID}`);
  };

  // Updated handleAddToCart to match NewArrivalOne functionality
  const handleAddToCart = async (productKeyID, productSizeKeyID, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation(); // Prevent card click from triggering
    }

    // Check if user is logged in using the helper function
    if (!isUserLoggedIn()) {
      try {
        sessionStorage.setItem(
          PENDING_CART_KEY,
          JSON.stringify({ type: "cart", productKeyID, productSizeKeyID, quantity: 1 })
        );
      } catch (err) {
        console.warn("Could not save pending action:", err);
      }
      showCartToast("Please log in to add items to your cart.", "error");
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      router.push(`/login?redirect=${encodeURIComponent(currentUrl)}`);
      return;
    }

    if (!productSizeKeyID) { 
      showCartToast("Product size not available", "error"); 
      return; 
    }

    try {
      setAddingToCart(productKeyID);
      const { data, error } = await AddToCartApi({ 
        productKeyID, 
        productSizeKeyID, 
        quantity: 1 
      });

      if (data && (data.statusCode === 200 || data.statusCode === 201)) {
        showCartToast("Product added to cart successfully!");
        // Optional: You can remove the redirect if you don't want to redirect
        // If you want to keep the redirect, uncomment the line below
        // setTimeout(() => router.push("/cart"), 500);
      } else {
        showCartToast(data?.errorMessage || error || "Failed to add to cart.", "error");
      }
    } catch (err) {
      showCartToast("Something went wrong. Please try again.", "error");
    } finally {
      setAddingToCart(null);
    }
  };

  const settings = {
    dots: false,
    arrows: true,
    infinite: products.length > 4,
    speed: 1000,
    slidesToShow: 4,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    nextArrow: <SampleNextArrow />,
    prevArrow: <SamplePrevArrow />,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 992,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  if (loading) {
    return (
      <section className="bs-section-wrapper">
        <div className="container text-center py-5">
          <h5>Loading Seasonal Products...</h5>
        </div>
      </section>
    );
  }

  return (
    <section className="bs-section-wrapper">
      <div className="container">
        {/* Header */}
        <div className="bs-header-flex">
          <h2 className="bs-main-title">
            Seasonal Products
            {/* Countdown Display Wrapper */}
            {(timeLeft.days > 0 || timeLeft.hours > 0 || timeLeft.minutes > 0) && (
              <span
                style={{
                  display: "inline-block",
                  marginLeft: 14,
                  fontSize: "0.55em",
                  fontWeight: 600,
                  verticalAlign: "middle",
                  background: "rgba(255,255,255,0.18)",
                  padding: "4px 12px",
                  borderRadius: 20,
                }}
              >
                Ends in: {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m
              </span>
            )}
          </h2>

          <div className="bs-navigation-wrapper">
            <Link href="/products" className="bs-view-all-link">
              View All Deals
            </Link>
          </div>
        </div>

        {products.length > 0 ? (
          <div className="bs-slider-container">
            <Slider {...settings}>
              {products.map((product) => (
                <div key={product.id} className="bs-card-spacing">
                  <div
                    className="agri-premium-card"
                    onClick={() => handleProductClick(product.keyId)}
                    style={{ cursor: "pointer" }}
                  >
                    {/* Image */}
                    <div className="card-img-wrapper">
                      <img
                        src={product.imgSrc}
                        alt={product.title}
                        onError={(e) => {
                          e.target.src =
                            "/assets/images/thumbs/products12 (1).png";
                        }}
                        style={{ width: "100%", height: "100%", objectFit: "contain", padding: "16px" }}
                      />
                      {product.discount && (
                        <span style={{
                          position: "absolute",
                          top: 10,
                          right: 10,
                          background: "#d1f2dd",
                          color: "#1a5c38",
                          padding: "3px 10px",
                          borderRadius: "20px",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          zIndex: 2,
                          boxShadow: "0 2px 6px rgba(0,0,0,0.15)"
                        }}>
                          {product.discount}
                        </span>
                      )}
                    </div>

                    {/* Info Box */}
                    <div className="card-info-box">
                      {product.category && (
                        <span style={{
                          display: "inline-block",
                          maxWidth: "100%",
                          background: "#f0f4f0",
                          padding: "2px 12px",
                          borderRadius: "20px",
                          fontSize: "0.7rem",
                          color: "#1a5c38",
                          fontWeight: 600,
                          marginBottom: "8px",
                          alignSelf: "flex-start",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis"
                        }}>
                          {product.category}
                        </span>
                      )}

                      <h6 className="agri-product-title" style={{
                        fontSize: "0.95rem",
                        fontWeight: 600,
                        marginBottom: "0",
                        lineHeight: 1.3,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis"
                      }}>
                        <span style={{ color: "#1a1a1a" }}>{product.title}</span>
                      </h6>

                      {product.weight && product.weight !== "N/A" && (
                        <div style={{
                          fontSize: "0.85rem",
                          color: "#555",
                          marginTop: "0",
                          marginBottom: "4px",
                          fontWeight: 500,
                          lineHeight: 1.2
                        }}>
                          {product.weight}
                        </div>
                      )}

                      <div style={{ marginBottom: "8px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1a5c38" }}>
                            ₹{product.price}/-
                          </span>
                          {product.oldPrice && product.oldPrice !== product.price && (
                            <span style={{ fontSize: "0.85rem", textDecoration: "line-through", color: "#999" }}>
                              ₹{product.oldPrice}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        className="btn-add-agri-cart"
                        onClick={(e) => handleAddToCart(
                          product.keyId,
                          product.productSizeKeyID,
                          e
                        )}
                        disabled={addingToCart === product.keyId}
                        style={{
                          width: "100%",
                          padding: "12px",
                          background: addingToCart === product.keyId ? "#5a9e72" : "#1a5c38",
                          color: "#fff",
                          border: "none",
                          borderRadius: "8px",
                          fontWeight: 600,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "8px",
                          transition: "all 0.2s",
                          marginTop: "auto",
                          height: "44px",
                          fontSize: "0.95rem"
                        }}
                      >
                        {addingToCart === product.keyId ? (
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
                            <span>Add to Cart</span>
                            <i className="ph-bold ph-shopping-cart" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </Slider>
          </div>
        ) : (
          <div className="text-center py-5">
            <h5>No Seasonal Products Found</h5>
          </div>
        )}
      </div>

      {/* Cart toast notification */}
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
        </div>
      )}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Fix: .slick-track uses display:flex, and without min-width:0 a slide
           won't shrink below its content's intrinsic width — a long product
           title pushes that one card wider than its siblings. */
        .bs-section-wrapper .slick-slide {
          min-width: 0;
        }

        .agri-premium-card {
          background: #fff;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
          transition: all 0.3s ease;
          height: 100%;
          width: 100%;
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

        @media (max-width: 768px) {
          .card-img-wrapper {
            height: 200px;
          }
        }
      `}</style>
    </section>
  );
};

export default HotDealsOne;