"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useSearchParams, useRouter } from "next/navigation";
import { GetProductWebModelApi } from "@/services/Product/productService";
import { ProductSizeWebListApi } from "@/services/ProductSize/productSizeService";
import { AddToCartApi, GetCartDetailsApi, UpdateCartApi } from "@/services/Cart/cartService";
import { AddToWishListApi, GetWishlistApi } from "@/services/Wishlist/wishlistService";
import { ReviewListApi, AddReviewApi } from "@/services/Review/reviewService";
import { isUserLoggedIn, getUserKeyID } from "@/helper/userSession";

const Slider = dynamic(() => import("react-slick"), { ssr: false });

const PENDING_ACTION_KEY = "pdPendingAction";

const ProductDetailsOne = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const productKeyID = searchParams.get("id") || null;
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const [productData, setProductData] = useState(null);
  const [productSizes, setProductSizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [mainImage, setMainImage] = useState("");

  // Cart state
  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartToast, setCartToast] = useState(null);

  // Wishlist state
  const [wishlisted, setWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [wishlistCheckLoading, setWishlistCheckLoading] = useState(true);

  // Review states
  const [reviews, setReviews] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    reviewTitle: "",
    reviewContent: "",
    rating: 5
  });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewToast, setReviewToast] = useState(null);

  // Save the action the user was trying to perform, then send them to login.
  // After a successful login the user is redirected back here (via ?redirect=)
  // and the saved action is auto-resumed.
  const redirectToLogin = (pendingAction) => {
    try {
      sessionStorage.setItem(PENDING_ACTION_KEY, JSON.stringify(pendingAction));
    } catch (e) {
      console.warn("Could not save pending action:", e);
    }
    const messages = {
      cart: "Please log in to add items to your cart.",
      wishlist: "Please log in to add items to your wishlist.",
      review: "Please log in to submit a review.",
    };
    const message = messages[pendingAction?.type] || "Please log in to continue.";
    if (pendingAction?.type === "review") {
      showReviewToast(message, "error");
    } else {
      showCartToast(message, "error");
    }
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    router.push(`/login?redirect=${encodeURIComponent(currentUrl)}`);
  };

  // Helper function to get user-friendly error messages
  const getUserFriendlyErrorMessage = (error) => {
    if (!error) return "Something went wrong. Please try again.";
    
    const errorStr = typeof error === 'string' ? error : JSON.stringify(error);
    const lowerError = errorStr.toLowerCase();
    
    if (lowerError.includes('token') || lowerError.includes('authorization') || lowerError.includes('unauthorized') || lowerError.includes('401')) {
      return "Please log in to continue.";
    }
    
    if (lowerError.includes('403') || lowerError.includes('forbidden')) {
      return "You don't have permission to perform this action. Please contact support if you think this is a mistake.";
    }
    
    if (lowerError.includes('404') || lowerError.includes('not found')) {
      return "The requested item could not be found. It may have been removed.";
    }
    
    if (lowerError.includes('500') || lowerError.includes('server')) {
      return "We're experiencing technical difficulties. Please try again in a few moments.";
    }
    
    if (lowerError.includes('network') || lowerError.includes('connection') || lowerError.includes('fetch')) {
      return "Unable to connect to the server. Please check your internet connection and try again.";
    }
    
    if (lowerError.includes('timeout') || lowerError.includes('timed out')) {
      return "The request took too long to complete. Please try again.";
    }
    
    if (lowerError.includes('invalid') || lowerError.includes('validation')) {
      return "Invalid input provided. Please check your details and try again.";
    }
    
    // Return the original error if it's a user-friendly message already
    if (errorStr.length < 100 && !errorStr.includes('object') && !errorStr.includes('undefined')) {
      return errorStr;
    }
    
    return "Something went wrong. Please try again later.";
  };

  // Modified showCartToast to optionally hide "View Cart" link
  const showCartToast = (msg, type = "success", showViewCart = true) => {
    const userFriendlyMsg = getUserFriendlyErrorMessage(msg);
    setCartToast({ msg: userFriendlyMsg, type, showViewCart });
    setTimeout(() => setCartToast(null), 3000);
  };

  const showReviewToast = (msg, type = "success") => {
    const userFriendlyMsg = getUserFriendlyErrorMessage(msg);
    setReviewToast({ msg: userFriendlyMsg, type });
    setTimeout(() => setReviewToast(null), 3000);
  };

  // Fetch cart details to keep it up to date
  const fetchCart = useCallback(async () => {
    setCartLoading(true);
    try {
      const { data, error } = await GetCartDetailsApi();
      if (error) {
        // Silent fail for cart - don't show error to user
        console.warn("Cart fetch error:", error);
      } else if (data) {
        const inner = data.responseData?.data ?? data.data ?? {};
        const list = Array.isArray(inner.cartItems) ? inner.cartItems
          : Array.isArray(inner) ? inner : [];
        setCartItems(list);
      }
    } catch (error) {
      console.warn("Cart fetch error:", error);
    }
    setCartLoading(false);
  }, []);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  // Keep quantity field in sync with cart whenever the selected size or cart changes
  useEffect(() => {
    if (!selectedSize) return;
    const cartItem = getCartItemForSize(selectedSize);
    setQuantity(cartItem ? cartItem.quantity : 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSize, cartItems]);

  // Fetch product details and sizes
  useEffect(() => {
    const fetchProductDetails = async () => {
      if (!productKeyID) {
        console.warn("No productKeyID provided");
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        // Fetch product details
        const productResponse = await GetProductWebModelApi(productKeyID);

        if (productResponse?.data?.responseData?.data) {
          const product = productResponse.data.responseData.data;
          setProductData(product);
          
          // Set main image (first image from product images)
          if (product.productImages && product.productImages.length > 0) {
            setMainImage(product.productImages[0].image);
          }
        } else {
          console.error("No product data found");
        }

        // Fetch product sizes
        const sizeResponse = await ProductSizeWebListApi({
          pageNo: 0,
          pageSize: 1000,
          searchKeyword: "",
          productKeyID: productKeyID,
          productUnitKeyID: "",
          fromDate: null,
          toDate: null
        });

        const rd = sizeResponse?.data?.responseData;
        const rawSizes = Array.isArray(rd?.data) ? rd.data
          : Array.isArray(rd) ? rd
          : Array.isArray(sizeResponse?.data?.data) ? sizeResponse.data.data
          : Array.isArray(sizeResponse?.data) ? sizeResponse.data
          : [];

        if (rawSizes.length > 0) {
          const sizes = rawSizes.map(s => {
            const price = Number(s.Price ?? s.price ?? 0);
            const discountPercentage = Number(s.DiscountPercentage ?? s.discountPercentage ?? 0);
            const finalUnitPrice = discountPercentage > 0
              ? price - (price * discountPercentage) / 100
              : price;
            return {
              productSizeKeyID:   s.ProductSizeKeyID   ?? s.productSizeKeyID,
              productSize:        s.ProductSize        ?? s.productSize,
              productUnit:        s.ProductUnit         ?? s.productUnit,
              price,
              discountPercentage,
              finalUnitPrice,
            };
          });
          
          const sortedSizes = [...sizes].sort((a, b) => {
            const priceA = parseFloat(a.price ?? a.Price ?? 0);
            const priceB = parseFloat(b.price ?? b.Price ?? 0);
            return priceA - priceB;
          });
          
          setProductSizes(sortedSizes);
          
          if (sortedSizes.length > 0) {
            setSelectedSize(sortedSizes[0]);
          }
        }
      } catch (error) {
        console.error("Error fetching product details:", error);
        // Don't show error to user for product loading failure
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [productKeyID]);

  // Fetch reviews when product loads; instant UI updates on submit are handled via optimistic state updates below
  const [ratingSummary, setRatingSummary] = useState({ averageRating: 0, totalReviews: 0, ratingDistribution: { 1:0, 2:0, 3:0, 4:0, 5:0 } });

  const fetchReviews = useCallback(async (silent = false) => {
    if (!productKeyID) return;
    if (!silent) setReviewLoading(true);
    try {
      const response = await ReviewListApi({ pageNo: 0, pageSize: 100, productKeyID });
      // Response: data.responseData.data.reviews + data.responseData.data.ratingSummary
      const inner = response?.data?.responseData?.data ?? {};
      const rawReviewList =
        inner.reviews ??
        inner.Reviews ??
        inner.reviewList ??
        inner.ReviewList ??
        (Array.isArray(inner.data) ? inner.data : null) ??
        [];
      const reviewList = Array.isArray(rawReviewList) ? rawReviewList : [];
      setReviews(reviewList);
      if (inner.ratingSummary) {
        setRatingSummary({
          averageRating: inner.ratingSummary.averageRating ?? 0,
          totalReviews:  inner.ratingSummary.totalReviews  ?? reviewList.length,
          ratingDistribution: inner.ratingSummary.ratingDistribution ?? { 1:0,2:0,3:0,4:0,5:0 },
        });
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      if (!silent) setReviewLoading(false);
    }
  }, [productKeyID]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // Check if product is in wishlist
  const checkWishlistStatus = useCallback(async () => {
    if (!productKeyID) {
      setWishlistCheckLoading(false);
      return;
    }
    
    setWishlistCheckLoading(true);
    try {
      const response = await GetWishlistApi({
        pageNo: 0,
        pageSize: 1000,
        searchKeyword: ""
      });
      
      if (response?.data?.responseData?.data) {
        const wishlistData = response.data.responseData.data;
        const wishlistItems = Array.isArray(wishlistData) ? wishlistData : [];
        const exists = wishlistItems.some(
          item => item.productKeyID === productKeyID || 
                  item.ProductKeyID === productKeyID
        );
        setWishlisted(exists);
      }
    } catch (error) {
      console.error("Error checking wishlist status:", error);
      // Silent fail for wishlist check
    } finally {
      setWishlistCheckLoading(false);
    }
  }, [productKeyID]);

  // Check wishlist status when product loads
  useEffect(() => {
    if (productKeyID) {
      checkWishlistStatus();
    }
  }, [productKeyID, checkWishlistStatus]);

  // Handle review form input changes
  const handleReviewInputChange = (e) => {
    const { name, value } = e.target;
    setReviewForm(prev => ({
      ...prev,
      [name]: value.replace(/^\s+/, "")
    }));
  };

  // Handle rating selection
  const handleRatingSelect = (rating) => {
    setReviewForm(prev => ({
      ...prev,
      rating
    }));
  };

  // Submit review
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    if (!productKeyID) {
      showReviewToast("Product not found", "error");
      return;
    }

    if (!reviewForm.reviewTitle.trim() || !reviewForm.reviewContent.trim()) {
      showReviewToast("Please fill in all fields", "error");
      return;
    }

    if (!isUserLoggedIn()) {
      redirectToLogin({
        type: "review",
        productKeyID,
        reviewForm,
      });
      return;
    }

    setReviewSubmitting(true);
    
    try {
      const response = await AddReviewApi({
        userKeyID: getUserKeyID(),
        productKeyID,
        reviewTitle: reviewForm.reviewTitle,
        reviewContent: reviewForm.reviewContent,
        rating: reviewForm.rating,
      });

      if (response?.data && (response.data.statusCode === 200 || response.data.statusCode === 201)) {
        showReviewToast("Review submitted successfully!");

        // Optimistic update: show the new review instantly, before the server round-trip completes
        const optimisticReview = {
          reviewKeyID: response?.data?.responseData?.data?.reviewKeyID ?? `temp-${Date.now()}`,
          userName: "You",
          reviewTitle: reviewForm.reviewTitle,
          reviewContent: reviewForm.reviewContent,
          rating: reviewForm.rating,
          createdOn: new Date().toISOString(),
        };
        setReviews(prev => [optimisticReview, ...prev]);
        setRatingSummary(prev => {
          const newTotal = prev.totalReviews + 1;
          const newAverage = ((prev.averageRating * prev.totalReviews) + reviewForm.rating) / newTotal;
          return {
            averageRating: newAverage,
            totalReviews: newTotal,
            ratingDistribution: {
              ...prev.ratingDistribution,
              [reviewForm.rating]: (prev.ratingDistribution[reviewForm.rating] ?? 0) + 1,
            },
          };
        });

        setReviewForm({ reviewTitle: "", reviewContent: "", rating: 5 });
        // Sync with the server in the background (silent, no spinner) to replace the optimistic entry with the real one
        fetchReviews(true);
      } else {
        const errorMsg = response?.error || response?.data?.message || "Failed to submit review";
        showReviewToast(errorMsg, "error");
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      showReviewToast(error, "error");
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Countdown timer
  useEffect(() => {
    const loadCountdown = async () => {
      const { getCountdown } = await import("../helper/Countdown");
      setTimeLeft(getCountdown());
    };
    loadCountdown();
    const interval = setInterval(() => {
      loadCountdown();
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Get only first 4 images
  const getProductImages = () => {
    if (!productData?.productImages) return [];
    return productData.productImages.slice(0, 4).map(img => img.image);
  };

  const productImages = getProductImages();

  // Format price
  const formatPrice = (price) => {
    if (!price) return "₹0.00";
    return `₹${parseFloat(price).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
  };

  // Calculate discount percentage
  const calculateDiscount = (price, discountPercentage) => {
    if (!price || !discountPercentage) return null;
    const discount = (parseFloat(price) * parseFloat(discountPercentage)) / 100;
    return parseFloat(price) - discount;
  };

  // Check if current size is already in cart
  const getCartItemForSize = (size = selectedSize) => {
    if (!size) return null;
    const sizeKeyID = size.productSizeKeyID ?? size.ProductSizeKeyID;
    return cartItems.find(c => c.productSizeKeyID === sizeKeyID) ?? null;
  };

  // Select a size
  const handleSelectSize = (size) => {
    setSelectedSize(size);
  };

  const handleAddToCart = async () => {
    if (!selectedSize) {
      showCartToast("Please select a packing size first.", "error");
      return;
    }
    if (!isUserLoggedIn()) {
      redirectToLogin({
        type: "cart",
        productKeyID,
        productSizeKeyID: selectedSize.productSizeKeyID ?? selectedSize.ProductSizeKeyID,
        quantity,
      });
      return;
    }
    setAddingToCart(true);
    const existingItem = getCartItemForSize();
    const sizeLabel = `${selectedSize.productSize ?? selectedSize.ProductSize}${selectedSize.productUnit ?? selectedSize.ProductUnit}`;
    const sizeKeyID = selectedSize.productSizeKeyID ?? selectedSize.ProductSizeKeyID;

    try {
      if (existingItem) {
        const cartKeyID = existingItem.cartKeyID;
        const { data, error } = await UpdateCartApi({ cartKeyID, quantity });
        if (data) {
          showCartToast(`Cart updated — ${sizeLabel} × ${quantity}`, "success", true);
          fetchCart();
        } else {
          showCartToast(error || "Failed to update cart.", "error");
        }
      } else {
        const { data, error } = await AddToCartApi({
          productKeyID,
          productSizeKeyID: sizeKeyID,
          quantity,
        });
        if (data) {
          showCartToast(`Added to cart — ${sizeLabel} × ${quantity}`, "success", true);
          fetchCart();
        } else {
          showCartToast(error || "Failed to add to cart.", "error");
        }
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      showCartToast(error, "error");
    } finally {
      setAddingToCart(false);
    }
  };

  // Enhanced wishlist handler with optimistic updates
  const handleWishlist = async () => {
    if (!productKeyID) {
      showCartToast("Product not found", "error", false);
      return;
    }

    if (!isUserLoggedIn()) {
      redirectToLogin({ type: "wishlist", productKeyID });
      return;
    }

    setWishlistLoading(true);
    
    // Optimistic UI update
    const previousState = wishlisted;
    setWishlisted(prev => !prev);
    
    try {
      const { data, error } = await AddToWishListApi({ 
        productKeyID: productKeyID 
      });
      
      // Check if the API call was successful
      if (data && (data.statusCode === 200 || data.statusCode === 201)) {
        // Don't show "View Cart" link for wishlist actions
        showCartToast(
          !previousState ? "Added to wishlist! ❤️" : "Removed from wishlist.",
          "success",
          false
        );
      } else {
        // Revert on failure
        setWishlisted(previousState);
        showCartToast(
          data?.errorMessage || error || "Failed to update wishlist.", 
          "error",
          false
        );
      }
    } catch (error) {
      console.error("Error updating wishlist:", error);
      // Revert on error
      setWishlisted(previousState);
      showCartToast(error, "error", false);
    } finally {
      setWishlistLoading(false);
    }
  };

  const pendingCartResumeRef = useRef(false);

  // Resume any pending action (add to cart / wishlist / review) that was
  // interrupted by a login redirect, once the user is back and logged in.
  useEffect(() => {
    if (!productKeyID || !isUserLoggedIn()) return;
    if (loading) return; // wait until product/sizes have loaded

    let pending;
    try {
      const raw = sessionStorage.getItem(PENDING_ACTION_KEY);
      if (!raw) return;
      pending = JSON.parse(raw);
    } catch (e) {
      sessionStorage.removeItem(PENDING_ACTION_KEY);
      return;
    }

    if (!pending || pending.productKeyID !== productKeyID) return;

    sessionStorage.removeItem(PENDING_ACTION_KEY);

    if (pending.type === "cart") {
      const size = productSizes.find(
        s => (s.productSizeKeyID ?? s.ProductSizeKeyID) === pending.productSizeKeyID
      );
      if (size) {
        pendingCartResumeRef.current = true;
        setQuantity(pending.quantity ?? 1);
        setSelectedSize(size);
      }
    } else if (pending.type === "wishlist") {
      handleWishlist();
    } else if (pending.type === "review") {
      if (pending.reviewForm) setReviewForm(pending.reviewForm);
      setTimeout(() => handleSubmitReview({ preventDefault: () => {} }), 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productKeyID, loading, productSizes]);

  // Fires the actual add-to-cart call once selectedSize has updated
  // from the pending-action resume above.
  useEffect(() => {
    if (pendingCartResumeRef.current && selectedSize) {
      pendingCartResumeRef.current = false;
      handleAddToCart();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSize]);

  const incrementQuantity = () => setQuantity(quantity + 1);
  const decrementQuantity = () =>
    setQuantity(quantity > 1 ? quantity - 1 : quantity);

  // Thumbnail settings
  const settingsThumbs = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 4,
    slidesToScroll: 1,
    focusOnSelect: true,
    responsive: [
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 3,
        }
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 2,
        }
      }
    ]
  };

  if (loading) {
    return (
      <section className="product-details py-80">
        <div className="container">
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3">Loading product details...</p>
          </div>
        </div>
      </section>
    );
  }

  if (!productData) {
    return (
      <section className="product-details py-80">
        <div className="container">
          <div className="text-center py-5">
            <i className="ph ph-warning" style={{ fontSize: "3rem", color: "#ccc" }} />
            <p className="mt-3">Product not found</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className='product-details py-80'>
      <div className='container'>
        <div className='row gy-4'>
          <div className='col-lg-12'>
            <div className='row gy-4'>
              {/* Left Side: Images */}
              <div className='col-xl-6'>
                <div className='product-details__left sticky-product'>
                  <div className='product-details__thumb-slider border border-gray-100 rounded-16 bg-white shadow-sm overflow-hidden'>
                    <div className='product-details__thumb flex-center h-100 p-4'>
                      {mainImage ? (
                        <img src={mainImage} alt={productData.productName} className="img-fluid" style={{ maxHeight: '450px', objectFit: 'contain' }} />
                      ) : (
                        <div className="text-center text-muted">
                          <i className="ph ph-image" style={{ fontSize: "4rem" }} />
                          <p>No image available</p>
                        </div>
                      )}
                    </div>
                  </div>
                  {productImages.length > 0 && (
                    <div className='mt-24'>
                      <div className='product-details__images-slider'>
                        <Slider {...settingsThumbs}>
                          {productImages.map((image, index) => (
                            <div
                              key={index}
                              onClick={() => setMainImage(image)}
                              style={{ cursor: 'pointer' }}
                            >
                              <div
                                className={`center max-w-120 max-h-120 h-100 flex-center border rounded-16 p-8 transition-all ${
                                  mainImage === image ? 'border-main-600 shadow-sm' : 'border-gray-100'
                                }`}
                              >
                                <img
                                  className='thum img-fluid'
                                  src={image}
                                  alt={`Thumbnail ${index}`}
                                  style={{ maxHeight: '80px', objectFit: 'cover' }}
                                />
                              </div>
                            </div>
                          ))}
                        </Slider>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Side: Product Content */}
              <div className='col-xl-6'>
                <div className='product-details__content'>
                  <h5 className='mb-12 fw-bold text-gray-900' style={{ fontSize: '1.75rem' }}>
                    {productData.productName || "Product Name"}
                  </h5>

                  {/* Rating & SKU */}
                  <div className='flex-align flex-wrap gap-12 mb-16'>
                    <div className='flex-align gap-4'>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span key={star} className='text-15 fw-medium text-warning-600 d-flex'>
                          <i className={`${star <= Math.round(ratingSummary.averageRating) ? 'ph-fill' : 'ph'} ph-star`} />
                        </span>
                      ))}
                      <span className='text-sm fw-bold text-neutral-600 ms-8'>
                        {ratingSummary.averageRating > 0 ? Number(ratingSummary.averageRating).toFixed(1) : "0.0"} Rating
                      </span>
                      <span className='text-sm text-gray-400 ms-4'>
                        ({ratingSummary.totalReviews} {ratingSummary.totalReviews === 1 ? 'Review' : 'Reviews'})
                      </span>
                    </div>
                  </div>

                  {/* Dynamic Price Display */}
                  <div className='mb-32 flex-align flex-wrap gap-24'>
                    <div className='flex-align gap-12'>
                      {selectedSize ? (
                        <>
                          <h3 className='mb-0 fw-bold text-gray-900'>
                            {formatPrice(selectedSize.finalUnitPrice ?? selectedSize.price)}
                          </h3>
                          {parseFloat(selectedSize.discountPercentage ?? 0) > 0 && (
                            <>
                              <span className='text-md text-gray-400 text-decoration-line-through'>
                                {formatPrice(selectedSize.price)}
                              </span>
                              <span className="badge bg-danger-50 text-danger-600 rounded-pill px-8 py-4 text-xs fw-bold">
                                SAVE {Math.round(parseFloat(selectedSize.discountPercentage))}%
                              </span>
                            </>
                          )}
                        </>
                      ) : (
                        <h3 className='mb-0 fw-bold text-gray-900'>Price on request</h3>
                      )}
                    </div>
                  </div>

                  {/* PREMIUM PACKING SIZE CARDS SECTION */}
                  {productSizes.length > 0 && (
                    <div className="booking-sizes-wrapper mb-32">
                      <span className="text-gray-900 fw-bold d-block mb-12" style={{ fontSize: '0.95rem', letterSpacing: '0.5px' }}>
                        Select packing size:
                      </span>
                      <div className="row g-3">
                        {productSizes.map((size, idx) => {
                          const isSelected = selectedSize?.productSizeKeyID === size.productSizeKeyID;
                          const hasDiscount = parseFloat(size.discountPercentage ?? 0) > 0;
                          return (
                            <div className="col-6 col-sm-3" key={size.productSizeKeyID ?? `size-${idx}`}>
                              <div
                                onClick={() => handleSelectSize(size)}
                                className={`p-12 text-center rounded-12 position-relative transition-all`}
                                style={{
                                  border: isSelected ? '2px solid var(--main-600, #28a745)' : '1px solid #e9ecef',
                                  backgroundColor: isSelected ? 'rgba(40, 167, 69, 0.04)' : '#fff',
                                  boxShadow: isSelected ? '0 4px 12px rgba(40, 167, 69, 0.12)' : 'none',
                                  cursor: 'pointer',
                                  transform: isSelected ? 'translateY(-2px)' : 'none',
                                  transition: 'all 0.2s ease-in-out'
                                }}
                              >
                                <span className={`d-block fw-bold text-sm ${isSelected ? 'text-main-600' : 'text-gray-800'}`}>
                                  {size.productSize}{size.productUnit}
                                </span>
                                {hasDiscount && (
                                  <span className="d-block text-xs text-gray-400 mt-2" style={{ textDecoration: 'line-through' }}>
                                    {formatPrice(size.price)}
                                  </span>
                                )}
                                <span className="d-block fw-bold text-sm text-gray-900 mt-1">
                                  {formatPrice(size.finalUnitPrice ?? size.price)}
                                </span>
                                {isSelected && (
                                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-circle bg-main-600 p-4 flex-center" style={{ width: '16px', height: '16px', backgroundColor: '#28a745' }}>
                                    <i className="ph ph-check text-white" style={{ fontSize: '10px' }} />
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Quantity & Premium Action Buttons Section */}
                  <span className='text-gray-900 fw-bold d-block mb-8 text-sm'>Quantity:</span>

                  <div className='d-flex flex-column gap-16'>
                    {/* Row 1: Quantity, Add to Cart, and Wishlist */}
                    <div className='d-flex flex-wrap align-items-center gap-12 w-100'>
                      {/* Quantity Counter */}
                      <div className='border border-gray-200 rounded-pill py-8 px-12 bg-white d-flex align-items-center shadow-sm' style={{ minWidth: '120px', justifyContent: 'space-between', height: '50px' }}>
                        <button
                          onClick={decrementQuantity}
                          type='button'
                          className='quantity__minus p-4 text-gray-500 hover-text-main-600 transition-all border-0 bg-transparent'
                        >
                          <i className='ph-bold ph-minus' />
                        </button>
                        <input
                          type='number'
                          className='quantity__input border-0 text-center fw-bold text-gray-900 w-36 bg-transparent'
                          value={quantity}
                          readOnly
                          style={{ outline: 'none', fontSize: '1rem' }}
                        />
                        <button
                          onClick={incrementQuantity}
                          type='button'
                          className='quantity__plus p-4 text-gray-500 hover-text-main-600 transition-all border-0 bg-transparent'
                        >
                          <i className='ph-bold ph-plus' />
                        </button>
                      </div>

                      {/* Add to Cart Button */}
                      <button
                        type="button"
                        onClick={handleAddToCart}
                        disabled={addingToCart || !selectedSize}
                        className='btn rounded-pill py-14 px-24 text-white fw-bold d-flex align-items-center justify-content-center gap-8 shadow transition-all flex-grow-1'
                        style={{
                          background: addingToCart ? '#5a9e72' : 'linear-gradient(135deg, #008A45 0%, #008A45 100%)',
                          border: 'none',
                          letterSpacing: '0.5px',
                          boxShadow: '0 4px 14px rgba(40, 167, 69, 0.3)',
                          height: '50px',
                          fontSize: '16px',
                          cursor: addingToCart || !selectedSize ? 'not-allowed' : 'pointer',
                          opacity: !selectedSize ? 0.7 : 1,
                        }}
                      >
                        {addingToCart ? (
                          <>
                            <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'pdSpin 0.7s linear infinite' }} />
                            Adding…
                          </>
                        ) : getCartItemForSize() ? (
                          <><i className='ph-bold ph-arrows-clockwise text-md' /> Update Cart</>
                        ) : (
                          <><i className='ph-bold ph-shopping-cart text-md' /> Add to Cart</>
                        )}
                      </button>
                    </div>

                    {/* Row 2: Action Icons */}
                    <div className='d-flex align-items-center gap-12 mt-8 border-top border-gray-100 pt-16'>
                      {/* Enhanced Wishlist Button */}
                      <button
                        type="button"
                        onClick={handleWishlist}
                        disabled={wishlistLoading || wishlistCheckLoading}
                        title={wishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                        className='w-52 h-52 text-xl flex-center rounded-circle'
                        style={{
                          border: "none",
                          cursor: (wishlistLoading || wishlistCheckLoading) ? "not-allowed" : "pointer",
                          background: wishlisted ? "#fee2e2" : "#f0f9f4",
                          color: wishlisted ? "#dc2626" : "#1a5c38",
                          transition: "all 0.2s",
                          opacity: wishlistCheckLoading ? 0.6 : 1,
                        }}
                      >
                        {wishlistLoading || wishlistCheckLoading ? (
                          <span style={{ 
                            width: 18, 
                            height: 18, 
                            border: "2px solid currentColor", 
                            borderTopColor: "transparent", 
                            borderRadius: "50%", 
                            display: "inline-block", 
                            animation: "pdSpin 0.7s linear infinite" 
                          }} />
                        ) : (
                          <i className={wishlisted ? "ph-fill ph-heart" : "ph ph-heart"} />
                        )}
                      </button>
                      <Link
                        href='#'
                        className='w-52 h-52 bg-main-50 text-main-600 text-xl hover-bg-main-600 hover-text-white flex-center rounded-circle'
                      >
                        <i className='ph ph-share-network' />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs Section */}
            <div className='pt-30'>
              <div className='product-dContent border rounded-24'>
                <div className='product-dContent__header border-bottom border-gray-100 flex-between flex-wrap gap-16'>
                  <ul
                    className='nav common-tab nav-pills mb-3'
                    id='pills-tab'
                    role='tablist'
                  >
                    <li className='nav-item' role='presentation'>
                      <button
                        className='nav-link active'
                        id='pills-description-tab'
                        data-bs-toggle='pill'
                        data-bs-target='#pills-description'
                        type='button'
                        role='tab'
                        aria-controls='pills-description'
                        aria-selected='true'
                      >
                        Description
                      </button>
                    </li>
                    <li className='nav-item' role='presentation'>
                      <button
                        className='nav-link'
                        id='pills-reviews-tab'
                        data-bs-toggle='pill'
                        data-bs-target='#pills-reviews'
                        type='button'
                        role='tab'
                        aria-controls='pills-reviews'
                        aria-selected='false'
                      >
                        Reviews {ratingSummary.totalReviews > 0 && `(${ratingSummary.totalReviews})`}
                      </button>
                    </li>
                  </ul>
                </div>

                <div className='product-dContent__box'>
                  <div className='tab-content' id='pills-tabContent'>
                    {/* Description Tab */}
                    <div
                      className='tab-pane fade show active'
                      id='pills-description'
                      role='tabpanel'
                      aria-labelledby='pills-description-tab'
                      tabIndex={0}
                    >
                      <div className='mb-40'>
                        <h6 className='mb-24'>Product Description</h6>
                        <p>{productData.description || "No description available for this product."}</p>
                      </div>
                      <div className='mb-40'>
                        <h6 className='mb-24'>Product Specifications</h6>
                        <ul className='mt-32'>
                          <li className='text-gray-400 mb-14 flex-align gap-14'>
                            <span className='w-20 h-20 bg-main-50 text-main-600 text-xs flex-center rounded-circle'>
                              <i className='ph ph-check' />
                            </span>
                            <span className='text-heading fw-medium'>
                              Product Name:
                              <span className='text-gray-500'> {productData.productName || "N/A"}</span>
                            </span>
                          </li>
                          <li className='text-gray-400 mb-14 flex-align gap-14'>
                            <span className='w-20 h-20 bg-main-50 text-main-600 text-xs flex-center rounded-circle'>
                              <i className='ph ph-check' />
                            </span>
                            <span className='text-heading fw-medium'>
                              Category:
                              <span className='text-gray-500'> {productData.category || "N/A"}</span>
                            </span>
                          </li>
                          <li className='text-gray-400 mb-14 flex-align gap-14'>
                            <span className='w-20 h-20 bg-main-50 text-main-600 text-xs flex-center rounded-circle'>
                              <i className='ph ph-check' />
                            </span>
                            <span className='text-heading fw-medium'>
                              Crop:
                              <span className='text-gray-500'> {productData.crop || "N/A"}</span>
                            </span>
                          </li>
                          {selectedSize && (
                            <>
                              <li className='text-gray-400 mb-14 flex-align gap-14'>
                                <span className='w-20 h-20 bg-main-50 text-main-600 text-xs flex-center rounded-circle'>
                                  <i className='ph ph-check' />
                                </span>
                                <span className='text-heading fw-medium'>
                                  Size:
                                  <span className='text-gray-500'> {selectedSize.productSize}{selectedSize.productUnit}</span>
                                </span>
                              </li>
                              <li className='text-gray-400 mb-14 flex-align gap-14'>
                                <span className='w-20 h-20 bg-main-50 text-main-600 text-xs flex-center rounded-circle'>
                                  <i className='ph ph-check' />
                                </span>
                                <span className='text-heading fw-medium'>
                                  Price:
                                  <span className='text-gray-500'> {formatPrice(selectedSize.finalUnitPrice ?? selectedSize.price)}</span>
                                </span>
                              </li>
                            </>
                          )}
                        </ul>
                      </div>
                    </div>

                    {/* Reviews Tab - Updated with dynamic data */}
                    <div
                      className='tab-pane fade'
                      id='pills-reviews'
                      role='tabpanel'
                      aria-labelledby='pills-reviews-tab'
                      tabIndex={0}
                    >
                      <div className='row g-4'>
                        <div className='col-lg-6'>
                          <h6 className='mb-24'>Customer Reviews</h6>
                          
                          {reviewLoading ? (
                            <div className="text-center py-4">
                              <div className="spinner-border text-success" role="status">
                                <span className="visually-hidden">Loading...</span>
                              </div>
                            </div>
                          ) : reviews.length > 0 ? (
                            reviews.map((review, index) => {
                              const name    = review.UserName ?? review.userName ?? "Customer";
                              const title   = review.ReviewTitle   ?? review.reviewTitle   ?? "";
                              const content = review.ReviewContent ?? review.reviewContent ?? "";
                              const rating  = Number(review.Rating ?? review.rating ?? 0);
                              const date    = review.CreatedOn ?? review.createdOn ?? review.createdDate;
                              const dateStr = date ? new Date(date).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" }) : "";

                              return (
                              <div key={review.ReviewKeyID ?? review.reviewKeyID ?? index} className={`d-flex align-items-start gap-24 ${index < reviews.length - 1 ? 'pb-44 border-bottom border-gray-100 mb-44' : ''}`}>
                                <div className="w-52 h-52 bg-main-100 rounded-circle flex-center flex-shrink-0">
                                  <span className="text-main-600 fw-bold">{name[0]?.toUpperCase()}</span>
                                </div>
                                <div className='flex-grow-1'>
                                  <div className='flex-between align-items-start gap-8'>
                                    <div>
                                      <h6 className='mb-12 text-md'>{name}</h6>
                                      <div className='flex-align gap-8'>
                                        {[1,2,3,4,5].map(star => (
                                          <span key={star} className='text-15 fw-medium text-warning-600 d-flex'>
                                            <i className={`${star <= Math.round(rating) ? 'ph-fill' : 'ph'} ph-star`} />
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                    {dateStr && <span className='text-gray-800 text-xs'>{dateStr}</span>}
                                  </div>
                                  {title && <h6 className='mb-14 text-md mt-24'>{title}</h6>}
                                  {content && <p className='text-gray-700'>{content}</p>}
                                </div>
                              </div>
                            );})
                          ) : (
                            <div className="text-center py-5">
                              <i className="ph ph-chat text-muted" style={{ fontSize: "3rem" }} />
                              <p className="mt-3 text-muted">No reviews yet. Be the first to review this product!</p>
                            </div>
                          )}

                          {/* Write a Review Form — login is enforced on submit, with auto-resume after redirect */}
                          {true ? (
                          <div className='mt-56'>
                            <div className=''>
                              <h6 className='mb-24'>Write a Review</h6>
                              <span className='text-heading mb-8 d-block'>
                                What is it like to Product?
                              </span>
                              <div className='flex-align gap-8'>
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => handleRatingSelect(star)}
                                    className={`text-20 fw-medium border-0 bg-transparent p-0 transition-all ${
                                      star <= reviewForm.rating ? 'text-warning-600' : 'text-gray-300'
                                    }`}
                                    style={{ cursor: 'pointer' }}
                                  >
                                    <i className={`${star <= reviewForm.rating ? 'ph-fill' : 'ph'} ph-star`} />
                                  </button>
                                ))}
                                <span className="ms-8 text-sm text-gray-500">
                                  {reviewForm.rating} / 5
                                </span>
                              </div>
                            </div>
                            <div className='mt-32'>
                              <form onSubmit={handleSubmitReview}>
                                <div className='mb-32'>
                                  <label
                                    htmlFor='reviewTitle'
                                    className='text-neutral-600 mb-8'
                                  >
                                    Review Title
                                  </label>
                                  <input
                                    type='text'
                                    className='common-input rounded-8'
                                    id='reviewTitle'
                                    name='reviewTitle'
                                    placeholder='Great Products'
                                    value={reviewForm.reviewTitle}
                                    onChange={handleReviewInputChange}
                                    required
                                  />
                                </div>
                                <div className='mb-32'>
                                  <label
                                    htmlFor='reviewContent'
                                    className='text-neutral-600 mb-8'
                                  >
                                    Review Content
                                  </label>
                                  <textarea
                                    className='common-input rounded-8'
                                    id='reviewContent'
                                    name='reviewContent'
                                    placeholder='Share your experience with this product...'
                                    value={reviewForm.reviewContent}
                                    onChange={handleReviewInputChange}
                                    rows={4}
                                    required
                                  />
                                </div>
                                <button
                                  type='submit'
                                  className='btn btn-main rounded-pill mt-10'
                                  disabled={reviewSubmitting}
                                >
                                  {reviewSubmitting ? (
                                    <>
                                      <span className="spinner-border spinner-border-sm me-2" role="status" />
                                      Submitting...
                                    </>
                                  ) : (
                                    'Submit Review'
                                  )}
                                </button>
                              </form>
                            </div>
                          </div>
                          ) : null}
                        </div>

                        <div className='col-lg-6'>
                          <div className='ms-xxl-5'>
                            <h6 className='mb-24'>Customers Feedback</h6>
                            <div className='d-flex flex-wrap gap-44'>
                              <div className='border border-gray-100 rounded-8 px-40 py-52 flex-center flex-column flex-shrink-0 text-center'>
                                <h2 className='mb-6 text-main-600'>
                                  {ratingSummary.averageRating > 0 ? Number(ratingSummary.averageRating).toFixed(1) : "0.0"}
                                </h2>
                                <div className='flex-center gap-8'>
                                  {[1,2,3,4,5].map(star => (
                                    <span key={star} className='text-15 fw-medium text-warning-600 d-flex'>
                                      <i className={`${star <= Math.round(ratingSummary.averageRating) ? 'ph-fill' : 'ph'} ph-star`} />
                                    </span>
                                  ))}
                                </div>
                                <span className='mt-16 text-gray-500'>
                                  {ratingSummary.totalReviews} {ratingSummary.totalReviews === 1 ? 'Rating' : 'Ratings'}
                                </span>
                              </div>
                              <div className='border border-gray-100 rounded-8 px-24 py-40 flex-grow-1'>
                                {[5,4,3,2,1].map(star => {
                                  const count = ratingSummary.ratingDistribution[star] ?? 0;
                                  const pct   = ratingSummary.totalReviews > 0 ? (count / ratingSummary.totalReviews) * 100 : 0;
                                  return (
                                    <div key={star} className='flex-align gap-8 mb-20'>
                                      <span className='text-gray-900 flex-shrink-0'>{star}</span>
                                      <div className='progress w-100 bg-gray-100 rounded-pill h-8' role='progressbar'>
                                        <div className='progress-bar bg-main-600 rounded-pill' style={{ width: `${pct}%` }} />
                                      </div>
                                      <div className='flex-align gap-4'>
                                        {[1,2,3,4,5].map(s => (
                                          <span key={s} className={`text-xs fw-medium ${s <= star ? 'text-warning-600' : 'text-gray-300'} d-flex`}>
                                            <i className={`${s <= star ? 'ph-fill' : 'ph'} ph-star`} />
                                          </span>
                                        ))}
                                      </div>
                                      <span className='text-gray-900 flex-shrink-0'>{count}</span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cart toast notification - Updated to conditionally show View Cart link */}
      {cartToast && (
        <div style={{
          position: 'fixed', bottom: 28, right: 28, zIndex: 9999,
          background: cartToast.type === 'success' ? '#1a5c38' : '#dc2626',
          color: '#fff', padding: '12px 20px', borderRadius: 12,
          display: 'flex', alignItems: 'center', gap: 10,
          fontSize: '0.85rem', fontWeight: 600,
          boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
          animation: 'pdToastIn 0.2s ease',
        }}>
          <i className={`ph ${cartToast.type === 'success' ? 'ph-check-circle' : 'ph-warning-circle'}`} />
          {cartToast.msg}
          {cartToast.type === 'success' && cartToast.showViewCart && (
            <Link href="/cart" style={{ color: '#fff', marginLeft: 8, textDecoration: 'underline', fontSize: '0.8rem' }}>
              View Cart ({cartItems.length})
            </Link>
          )}
        </div>
      )}

      {/* Review toast notification */}
      {reviewToast && (
        <div style={{
          position: 'fixed', bottom: 100, right: 28, zIndex: 9999,
          background: reviewToast.type === 'success' ? '#1a5c38' : '#dc2626',
          color: '#fff', padding: '12px 20px', borderRadius: 12,
          display: 'flex', alignItems: 'center', gap: 10,
          fontSize: '0.85rem', fontWeight: 600,
          boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
          animation: 'pdToastIn 0.2s ease',
        }}>
          <i className={`ph ${reviewToast.type === 'success' ? 'ph-check-circle' : 'ph-warning-circle'}`} />
          {reviewToast.msg}
        </div>
      )}

      <style>{`
        @keyframes pdSpin { to { transform: rotate(360deg); } }
        @keyframes pdToastIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </section>
  );
};

export default ProductDetailsOne;