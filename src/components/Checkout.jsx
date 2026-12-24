"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GetCartDetailsApi, UpdateCartApi } from "@/services/Cart/cartService";
import {
  PlaceOrderApi,
  CreateRazorpayOrderApi,
} from "@/services/Order/orderService";
import { ValidateCouponApi } from "@/services/Coupon/couponService";
import { GetProfileApi } from "@/services/Profile/profileService";
import {
  getUserKeyID,
  getUserToken,
  isUserLoggedIn,
} from "@/helper/userSession";
import { startRazorpayPayment } from "@/helper/razorpay";
import {
  GetDistrictsApi,
  GetPlacesByDistrictApi,
  GetPincodeApi,
} from "@/services/Location/locationService";

const Checkout = () => {
  const router = useRouter();

  // ── Form state ──
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [district, setDistrict] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [city, setCity] = useState("");
  const [postCode, setPostCode] = useState("");
  const [phoneNo, setPhoneNo] = useState("");

  // ── District -> Town/City -> Pincode cascade state ──
  const [districts, setDistricts] = useState([]);
  const [places, setPlaces] = useState([]);
  const [districtsLoading, setDistrictsLoading] = useState(true);
  const [placesLoading, setPlacesLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [errors, setErrors] = useState({});

  // ── Cart state ──
  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState({});
  const [cartLoading, setCartLoading] = useState(true);

  // ── Coupon state ──
  const [couponCode, setCouponCode] = useState("");
  const [couponApplying, setCouponApplying] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // ── Order state ──
  const [placing, setPlacing] = useState(false);
  const [toast, setToast] = useState(null);

  // ── Profile loading state ──
  const [profileLoading, setProfileLoading] = useState(true);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Fetch user profile for prefilling (only specific fields) ──
  const fetchUserProfile = useCallback(async () => {
    if (!isUserLoggedIn()) {
      setProfileLoading(false);
      return;
    }

    try {
      const { data, error } = await GetProfileApi();
      if (data && (data.statusCode === 200 || data.statusCode === 201)) {
        const d = data.responseData?.data ?? data.responseData ?? {};

        // Only prefill these specific fields
        setFirstName(d.FirstName ?? d.firstName ?? "");
        setLastName(d.LastName ?? d.lastName ?? "");
        setBusinessName(d.BusinessName ?? d.businessName ?? "");
        setPhoneNo(d.PhoneNo ?? d.phoneNo ?? "");
        setEmail(d.Email ?? d.email ?? "");

        // DO NOT prefill these fields - leave them empty for user to fill
        // setStreetAddress - intentionally left empty
        // setCity - intentionally left empty
        // setPostCode - intentionally left empty
        // District is not in profile, so it stays empty too
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  // ── Fetch cart ──
  const fetchCart = useCallback(async () => {
    if (!isUserLoggedIn()) {
      showToast("Please log in to continue checkout.", "error");
      router.push("/login");
      return;
    }
    setCartLoading(true);
    try {
      const { data } = await GetCartDetailsApi();
      if (data) {
        const inner = data.responseData?.data ?? data.data ?? {};
        setCartItems(Array.isArray(inner.cartItems) ? inner.cartItems : []);
        setCartSummary(inner.cartSummary ?? {});
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        showToast("Session expired. Please log in again.", "error");
        router.push("/login");
      } else {
        showToast("Failed to load cart details", "error");
      }
    }
    setCartLoading(false);
  }, [router]);

  // ── Load both profile and cart on mount ──
  useEffect(() => {
    if (isUserLoggedIn()) {
      fetchUserProfile();
      fetchCart();
    } else {
      setProfileLoading(false);
    }
  }, [fetchUserProfile, fetchCart]);

  // ── Load districts for the District dropdown on mount ──
  useEffect(() => {
    const loadDistricts = async () => {
      setDistrictsLoading(true);
      try {
        const { data } = await GetDistrictsApi();
        const list = Array.isArray(data) ? data : [];
        setDistricts(list);
      } catch (error) {
        console.error("Error fetching districts:", error);
      }
      setDistrictsLoading(false);
    };
    loadDistricts();
  }, []);

  // ── When District changes: reset Town/City + Postcode, fetch places ──
  const handleDistrictChange = async (value) => {
    setDistrict(value);
    setCity("");
    setPostCode("");
    setPlaces([]);
    setErrors((p) => ({ ...p, district: "", city: "", postCode: "" }));

    if (!value) return;

    setPlacesLoading(true);
    try {
      const { data } = await GetPlacesByDistrictApi(value);
      const list = Array.isArray(data) ? data.map((r) => r.place) : [];
      setPlaces(list);
    } catch (error) {
      console.error("Error fetching places:", error);
    }
    setPlacesLoading(false);
  };

  // ── When Town/City changes: fetch and auto-fill Postcode ──
  const handleCityChange = async (value) => {
    setCity(value);
    setPostCode("");
    setErrors((p) => ({ ...p, city: "", postCode: "" }));

    if (!value || !district) return;

    try {
      const { data } = await GetPincodeApi({ district, place: value });
      if (data?.pincode) {
        setPostCode(data.pincode);
      }
    } catch (error) {
      console.error("Error fetching pincode:", error);
    }
  };

  // ── Apply / Remove Coupon ──
  const handleApplyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) {
      showToast("Please enter a coupon code.", "error");
      return;
    }
    if (!isUserLoggedIn()) {
      showToast("Please log in to your account to apply a coupon code.", "error");
      return;
    }
    setCouponApplying(true);
    const { data, error } = await ValidateCouponApi({ couponCode: code, userKeyID: getUserKeyID() });
    if (data && (data.statusCode === 200 || data.statusCode === 201)) {
      const d = data.responseData?.data ?? data.responseData ?? data.data ?? {};
      const discount = Number(
        d.couponAmount ?? d.couponValidAmount ?? d.CouponValidAmount ?? d.discountAmount ?? d.DiscountAmount ?? 0
      );
      setAppliedCoupon({ code: d.couponCode ?? code, discount });
      showToast(data.message ?? "Coupon applied successfully.");
    } else {
      setAppliedCoupon(null);
      const rawMessage = data?.errorMessage ?? data?.message ?? error ?? "";
      const isAuthError = data?.statusCode === 401 || /token/i.test(rawMessage);
      showToast(
        isAuthError
          ? "Your session has expired. Please log in again to apply this coupon."
          : rawMessage || "Invalid coupon code.",
        "error"
      );
    }
    setCouponApplying(false);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
  };

  // ── Validation ──
  const validate = () => {
    const e = {};
    if (!firstName.trim()) e.firstName = "First name is required.";
    if (!lastName.trim()) e.lastName = "Last name is required.";
    if (!district.trim()) e.district = "District is required.";
    if (!streetAddress.trim()) e.streetAddress = "Street address is required.";
    if (!city.trim()) e.city = "City is required.";
    if (!postCode.trim()) {
      e.postCode = "Postcode is required.";
    } else if (!/^\d{6}$/.test(postCode.trim())) {
      e.postCode = "Enter a valid 6-digit postcode (numbers only).";
    }
    if (!phoneNo.trim()) {
      e.phoneNo = "Phone number is required.";
    } else if (!/^[6-9]\d{9}$/.test(phoneNo.trim())) {
      e.phoneNo = "Enter a valid 10-digit mobile number.";
    }
    if (!email.trim()) {
      e.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      e.email = "Enter a valid email address.";
    }
    return e;
  };

  // ── Submit the order after successful payment ──
  const submitOrder = async (paymentInfo = {}) => {
    const orderAddress = `${streetAddress.trim()}, ${city.trim()}, ${district.trim()}, ${postCode.trim()}`;

    const orderCartItems = cartItems.map((item) => ({
      productKeyID: item.productKeyID,
      productSizeKeyID: item.productSizeKeyID,
      productName: item.productName,
      productSize: item.productSize,
      productUnit: item.productUnit,
      price: Number(item.price),
      discountPercentage: Number(item.discountPercentage ?? 0),
      finalUnitPrice: Number(item.finalUnitPrice),
      quantity: Number(item.quantity),
      subTotal: Number(item.subTotal),
    }));

    try {
      const userKeyID = getUserKeyID();
      const token = getUserToken();

      if (!token || !userKeyID) {
        showToast("Your session has expired. Please log in again.", "error");
        router.push("/login");
        setPlacing(false);
        return;
      }

      const { data, error } = await PlaceOrderApi({
        userKeyID,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        businessName: businessName.trim(),
        phoneNo: phoneNo.trim(),
        email: email.trim(),
        orderAddress,
        gst: gstAmount,
        shippingCharges: shippingCharge,
        couponAmount: couponDiscount,
        cartItems: orderCartItems,
        orderNotes: orderNotes.trim(),
        paymentStatus: "Paid",
        razorpayOrderID: paymentInfo.razorpayOrderID ?? null,
        razorpayPaymentID: paymentInfo.razorpayPaymentID ?? null,
        razorpaySignature: paymentInfo.razorpaySignature ?? null,
      });

      if (data && (data.statusCode === 200 || data.statusCode === 201)) {
        setCartItems([]);
        setCartSummary({});

        try {
          await Promise.all(
            cartItems
              .filter((item) => item.cartKeyID)
              .map((item) =>
                UpdateCartApi({ cartKeyID: item.cartKeyID, quantity: 0 }),
              ),
          );
        } catch (clearErr) {
          console.error(
            "Cart clear after order failed (non-blocking):",
            clearErr,
          );
        }

        const orderID =
          data.responseData?.data?.OrderID ??
          data.responseData?.data?.orderID ??
          data.responseData?.OrderID ??
          data.responseData?.orderID ??
          null;
                                
        const confirmationEmail = email.trim();

        const params = new URLSearchParams();
        if (orderID != null) params.set("OrderID", orderID);
        if (confirmationEmail) params.set("email", confirmationEmail);

        const queryString = params.toString();
        router.push(`/order-success${queryString ? `?${queryString}` : ""}`);
      } else {
        showToast(
          data?.errorMessage ||
            data?.message ||
            error ||
            "Order could not be saved after payment. Please contact support.",
          "error",
        );
      }
    } catch (error) {
      console.error("Order submission error:", error);
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        showToast("Authorization failed. Please log in again.", "error");
        router.push("/login");
      } else {
        showToast(
          "An error occurred while placing your order. Please contact support.",
          "error",
        );
      }
    }
    setPlacing(false);
  };

  // ── Place Order: validate → open Razorpay → submit order on payment success ──
  const handlePlaceOrder = async () => {
    debugger;
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstKey = Object.keys(validationErrors)[0];
      document.getElementById(firstKey)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }

    if (cartItems.length === 0) {
      showToast("Your cart is empty.", "error");
      return;
    }

    setPlacing(true);

    try {
      // Razorpay expects amount in paise (smallest currency unit), not rupees.
      // Sending rupees directly caused the checkout widget to display 1/100th of the real total (e.g. ₹4.80 instead of ₹480.00).
      const amountInPaise = Math.round(estimatedTotal * 100);

      const razorpayOrderResponse = await CreateRazorpayOrderApi({
        amount: amountInPaise,
      });

      const razorpayOrderID =
        razorpayOrderResponse?.data?.responseData?.data?.razorpayOrderID ||
        razorpayOrderResponse?.data?.responseData?.razorpayOrderID;

      if (!razorpayOrderID) {
        showToast("Unable to create payment order. Please try again.", "error");
        setPlacing(false);
        return;
      }

      await startRazorpayPayment({
        amount: amountInPaise,
        razorpayOrderID,

        name: "Agri Search (India) Pvt. Ltd.",
        description: `Order #${Date.now()}`,

        prefill: {
          name: `${firstName.trim()} ${lastName.trim()}`,
          email: email.trim(),
          contact: phoneNo.trim(),
        },

        notes: {
          userKeyID: getUserKeyID() || "",
          orderTotal: estimatedTotal,
          itemsCount: cartItems.length,
          orderDate: new Date().toISOString(),
        },

        onSuccess: async (paymentResponse) => {
          await submitOrder({
            razorpayPaymentID: paymentResponse.razorpay_payment_id,
            razorpayOrderID: paymentResponse.razorpay_order_id,
            razorpaySignature: paymentResponse.razorpay_signature,
          });
        },

        onFailure: (error) => {
          console.error("Payment failed:", error);
          showToast(
            error?.description || "Payment failed. Please try again.",
            "error",
          );
          setPlacing(false);
        },

        onDismiss: () => {
          showToast("Payment cancelled.", "error");
          setPlacing(false);
        },
      });
    } catch (error) {
      console.error("Unexpected error:", error);
      showToast("An unexpected error occurred. Please try again.", "error");
      setPlacing(false);
    }
  };

  // ── Format currency ──
  const fmt = (val) =>
    Number(val).toLocaleString("en-IN", { minimumFractionDigits: 2 });

  // ── Calculate totals ──
  const GST_RATE = 0.2;

  const subtotal = cartSummary.subTotal ?? 0;
  const totalItems = cartSummary.totalItems ?? cartItems.length;
  const couponDiscount = appliedCoupon?.discount ?? cartSummary.couponDiscount ?? 0;
  const shippingCharge = cartSummary.shippingCharge ?? 0;
  const gstAmount = Math.max(0, subtotal - couponDiscount) * GST_RATE;
  const estimatedTotal =
    Math.max(0, subtotal - couponDiscount) + shippingCharge + gstAmount;

  return (
    <section className="agri-checkout-wrapper">
      <div className="container">
        <div className="agri-checkout-grid">
          {/* ── Left: Billing Form ── */}
          <div className="checkout-form-area">
            <div className="agri-card">
              <h4 className="card-heading">
                <i className="ph ph-map-pin-line" /> Billing & Shipping Details
              </h4>

              {profileLoading ? (
                <div style={{ padding: "20px", textAlign: "center" }}>
                  <div
                    style={{
                      height: 14,
                      width: "100%",
                      marginBottom: 10,
                      borderRadius: 6,
                      background:
                        "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)",
                      backgroundSize: "200% 100%",
                      animation: "shimmer 1.2s infinite",
                    }}
                  />
                  <div
                    style={{
                      height: 14,
                      width: "80%",
                      marginBottom: 10,
                      borderRadius: 6,
                      background:
                        "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)",
                      backgroundSize: "200% 100%",
                      animation: "shimmer 1.2s infinite",
                    }}
                  />
                  <div
                    style={{
                      height: 14,
                      width: "90%",
                      borderRadius: 6,
                      background:
                        "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)",
                      backgroundSize: "200% 100%",
                      animation: "shimmer 1.2s infinite",
                    }}
                  />
                  <span style={{ color: "#999", fontSize: "0.85rem" }}>
                    Loading profile data...
                  </span>
                </div>
              ) : (
                <div className="agri-form">
                  <div className="form-row-2">
                    <div className="input-group-custom">
                      <label>First Name *</label>
                      <div className="input-with-icon">
                        <i className="ph ph-user" />
                        <input
                          id="firstName"
                          type="text"
                          placeholder="Shrikant"
                          value={firstName}
                          onChange={(e) => {
                            setFirstName(e.target.value.replace(/^\s+/, ""));
                            setErrors((p) => ({ ...p, firstName: "" }));
                          }}
                        />
                      </div>
                      {errors.firstName && (
                        <div className="co-error">{errors.firstName}</div>
                      )}
                    </div>
                    <div className="input-group-custom">
                      <label>Last Name *</label>
                      <div className="input-with-icon">
                        <i className="ph ph-user" />
                        <input
                          id="lastName"
                          type="text"
                          placeholder="Sanga"
                          value={lastName}
                          onChange={(e) => {
                            setLastName(e.target.value.replace(/^\s+/, ""));
                            setErrors((p) => ({ ...p, lastName: "" }));
                          }}
                        />
                      </div>
                      {errors.lastName && (
                        <div className="co-error">{errors.lastName}</div>
                      )}
                    </div>
                  </div>

                  <div className="input-group-custom">
                    <label>Business Name (Optional)</label>
                    <div className="input-with-icon">
                      <i className="ph ph-buildings" />
                      <input
                        type="text"
                        placeholder="Agri Search"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value.replace(/^\s+/, ""))}
                      />
                    </div>
                  </div>

                  <div className="input-group-custom">
                    <label>District *</label>
                    <div className="input-with-icon">
                      <i className="ph ph-globe-hemisphere-west" />
                      <select
                        id="district"
                        value={district}
                        onChange={(e) => handleDistrictChange(e.target.value)}
                        disabled={districtsLoading}
                      >
                        <option value="">
                          {districtsLoading ? "Loading districts..." : "Select District"}
                        </option>
                        {districts.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    {errors.district && (
                      <div className="co-error">{errors.district}</div>
                    )}
                  </div>

                  <div className="input-group-custom">
                    <label>Street Address *</label>
                    <div className="input-with-icon mb-3">
                      <i className="ph ph-house-line" />
                      <input
                        id="streetAddress"
                        type="text"
                        placeholder="House number and street name"
                        value={streetAddress}
                        onChange={(e) => {
                          setStreetAddress(e.target.value.replace(/^\s+/, ""));
                          setErrors((p) => ({ ...p, streetAddress: "" }));
                        }}
                      />
                    </div>
                    {errors.streetAddress && (
                      <div className="co-error">{errors.streetAddress}</div>
                    )}
                  </div>

                  <div className="form-row-2">
                    <div className="input-group-custom">
                      <label>Town / City *</label>
                      <div className="input-with-icon">
                        <i className="ph ph-tree-structure" />
                        <select
                          id="city"
                          value={city}
                          onChange={(e) => handleCityChange(e.target.value)}
                          disabled={!district || placesLoading}
                        >
                          <option value="">
                            {!district
                              ? "Select District first"
                              : placesLoading
                              ? "Loading towns..."
                              : "Select Town / City"}
                          </option>
                          {places.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </div>
                      {errors.city && (
                        <div className="co-error">{errors.city}</div>
                      )}
                    </div>
                    <div className="input-group-custom">
                      <label>Postcode / ZIP *</label>
                      <div className="input-with-icon">
                        <i className="ph ph-map-pin" />
                        <input
                          id="postCode"
                          type="text"
                          placeholder="422005"
                          inputMode="numeric"
                          maxLength={6}
                          value={postCode}
                          readOnly
                        />
                      </div>
                      {errors.postCode && (
                        <div className="co-error">{errors.postCode}</div>
                      )}
                    </div>
                  </div>

                  <div className="form-row-2">
                    <div className="input-group-custom">
                      <label>Phone Number *</label>
                      <div className="input-with-icon">
                        <i className="ph ph-phone" />
                        <input
                          id="phoneNo"
                          type="tel"
                          placeholder="9876543210"
                          maxLength={10}
                          value={phoneNo}
                          onChange={(e) => {
                            setPhoneNo(e.target.value.replace(/\D/g, ""));
                            setErrors((p) => ({ ...p, phoneNo: "" }));
                          }}
                        />
                      </div>
                      {errors.phoneNo && (
                        <div className="co-error">{errors.phoneNo}</div>
                      )}
                    </div>
                    <div className="input-group-custom">
                      <label>Email Address *</label>
                      <div className="input-with-icon">
                        <i className="ph ph-envelope-simple" />
                        <input
                          id="email"
                          type="email"
                          placeholder="john@example.com"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value.replace(/^\s+/, ""));
                            setErrors((p) => ({ ...p, email: "" }));
                          }}
                        />
                      </div>
                      {errors.email && (
                        <div className="co-error">{errors.email}</div>
                      )}
                    </div>
                  </div>

                  <div className="additional-info-box">
                    <h5 className="sub-heading">
                      <i className="ph ph-notepad" /> Additional Information
                    </h5>
                    <div className="input-group-custom m-0">
                      <label>Order Notes (Optional)</label>
                      <textarea
                        rows="4"
                        placeholder="Notes about your order, e.g. special delivery instructions."
                        value={orderNotes}
                        onChange={(e) => setOrderNotes(e.target.value.replace(/^\s+/, ""))}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── Right: Order Summary ── */}
          <div className="checkout-sidebar-area">
            <div className="agri-card summary-sticky">
              <div className="order-summary-header">
                <h5>
                  <i className="ph ph-basket" /> Your Basket Summary
                </h5>
              </div>

              <div className="summary-table-like">
                <div className="table-row-head">
                  <span>Product</span>
                  <span>Subtotal</span>
                </div>

                {cartLoading ? (
                  [1, 2].map((i) => (
                    <div
                      key={i}
                      style={{
                        height: 14,
                        margin: "10px 0",
                        borderRadius: 6,
                        background:
                          "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)",
                        backgroundSize: "200% 100%",
                        animation: "shimmer 1.2s infinite",
                      }}
                    />
                  ))
                ) : cartItems.length === 0 ? (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "16px 0",
                      color: "#aaa",
                      fontSize: "0.85rem",
                    }}
                  >
                    Cart is empty.{" "}
                    <Link href="/products" style={{ color: "#1a5c38" }}>
                      Shop now
                    </Link>
                  </div>
                ) : (
                  cartItems.map((item, idx) => (
                    <div key={item.cartKeyID ?? idx} className="table-row-item">
                      <div className="prod-meta">
                        <span className="prod-name">{item.productName}</span>
                        <span className="prod-qty">
                          {item.productSize}
                          {item.productUnit} × {item.quantity}
                        </span>
                      </div>
                      <span className="prod-price">₹{fmt(item.subTotal)}</span>
                    </div>
                  ))
                )}

                {!cartLoading && cartItems.length > 0 && (
                  <div className="calculations-segment">
                    <div className="coupon-box">
                      {appliedCoupon ? (
                        <div className="coupon-applied-chip">
                          <span className="coupon-applied-label">
                            <i className="ph ph-ticket" /> {appliedCoupon.code} applied
                          </span>
                          <button
                            type="button"
                            className="coupon-remove-btn"
                            onClick={handleRemoveCoupon}
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <div className="coupon-input-row">
                          <input
                            type="text"
                            placeholder="Enter coupon code"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value.replace(/^\s+/, "").toUpperCase())}
                            onKeyDown={(e) => { if (e.key === "Enter") handleApplyCoupon(); }}
                            disabled={couponApplying}
                            className="coupon-input"
                          />
                          <button
                            type="button"
                            className="coupon-apply-btn"
                            onClick={handleApplyCoupon}
                            disabled={couponApplying}
                          >
                            {couponApplying ? "…" : "Apply"}
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="calc-row">
                      <span className="label">
                        Subtotal ({totalItems} items)
                      </span>
                      <span className="value">₹{fmt(subtotal)}</span>
                    </div>
                    {couponDiscount > 0 && (
                      <div className="calc-row text-green">
                        <span className="label">Coupon Discount</span>
                        <span className="value">-₹{fmt(couponDiscount)}</span>
                      </div>
                    )}
                    <div className="calc-row text-green">
                      <span className="label">Eco Shipping</span>
                      <span className="value">
                        {shippingCharge > 0
                          ? `₹${fmt(shippingCharge)}`
                          : "Free"}
                      </span>
                    </div>
                    <div className="calc-row">
                      <span className="label">Estimated Taxes (GST 20%)</span>
                      <span className="value">₹{fmt(gstAmount)}</span>
                    </div>
                    <div className="calc-row total-row">
                      <span className="label">Total Amount</span>
                      <span className="value">₹{fmt(estimatedTotal)}</span>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="place-order-agri-btn"
                onClick={handlePlaceOrder}
                disabled={
                  placing ||
                  cartLoading ||
                  cartItems.length === 0 ||
                  profileLoading
                }
                style={{
                  opacity:
                    placing || cartItems.length === 0 || profileLoading
                      ? 0.7
                      : 1,
                  cursor:
                    placing || cartItems.length === 0 || profileLoading
                      ? "not-allowed"
                      : "pointer",
                }}
              >
                {placing ? (
                  <>
                    <span className="co-spinner" /> Processing…
                  </>
                ) : (
                  <>
                    Proceed to Payment <i className="ph ph-leaf" />
                  </>
                )}
              </button>

              {!cartLoading && cartItems.length > 0 && (
                <div
                  style={{
                    marginTop: "12px",
                    fontSize: "0.75rem",
                    color: "#6b7280",
                    textAlign: "center",
                  }}
                >
                  <i
                    className="ph ph-lock-simple"
                    style={{ marginRight: "4px" }}
                  />
                  Secure payment via Razorpay
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Toast Notification ── */}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 28,
            right: 28,
            zIndex: 9999,
            background: toast.type === "success" ? "#1a5c38" : "#dc2626",
            color: "#fff",
            padding: "12px 20px",
            borderRadius: 12,
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: "0.85rem",
            fontWeight: 600,
            boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
            maxWidth: "400px",
          }}
        >
          <i
            className={`ph ${toast.type === "success" ? "ph-check-circle" : "ph-warning-circle"}`}
          />
          {toast.msg}
        </div>
      )}

      <style>{`
        .co-error { 
          font-size: 0.76rem; 
          color: #dc2626; 
          margin-top: 4px; 
        }
        
        .co-spinner { 
          width: 15px; 
          height: 15px; 
          border: 2px solid rgba(255,255,255,0.35); 
          border-top-color: #fff; 
          border-radius: 50%; 
          display: inline-block; 
          animation: coSpin 0.7s linear infinite; 
          margin-right: 8px;
        }
        
        @keyframes coSpin { 
          to { transform: rotate(360deg); } 
        }
        
        @keyframes shimmer { 
          0% { background-position: 200% 0; } 
          100% { background-position: -200% 0; } 
        }
        
        .place-order-agri-btn:disabled { 
          opacity: 0.7; 
          cursor: not-allowed; 
        }
        
        .place-order-agri-btn {
          width: 100%;
          padding: 14px 24px;
          background: #1a5c38;
          color: #fff;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        
        .place-order-agri-btn:hover:not(:disabled) {
          background: #134a2d;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(26, 92, 56, 0.3);
        }
        
        .agri-checkout-wrapper {
          padding: 40px 0;
          background: #f7faf8;
          min-height: 100vh;
        }
        
        .agri-checkout-grid {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: 30px;
        }
        
        @media (max-width: 992px) {
          .agri-checkout-grid {
            grid-template-columns: 1fr;
          }
        }
        
        .agri-card {
          background: #fff;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
        }
        
        .card-heading {
          font-size: 1.1rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .agri-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        
        .form-row-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        
        @media (max-width: 576px) {
          .form-row-2 {
            grid-template-columns: 1fr;
          }
        }
        
        .input-group-custom {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        
        .input-group-custom label {
          font-size: 0.85rem;
          font-weight: 500;
          color: #374151;
        }
        
        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }
        
        .input-with-icon i {
          position: absolute;
          left: 12px;
          color: #9ca3af;
          font-size: 1.1rem;
        }
        
        .input-with-icon input,
        .input-with-icon select,
        .input-with-icon textarea {
          width: 100%;
          padding: 10px 12px 10px 40px;
          border: 1.5px solid #e5e7eb;
          border-radius: 8px;
          font-size: 0.9rem;
          transition: all 0.3s ease;
          background: #fafcfa;
        }
        
        .input-with-icon input:focus,
        .input-with-icon select:focus,
        .input-with-icon textarea:focus {
          outline: none;
          border-color: #1a5c38;
          box-shadow: 0 0 0 3px rgba(26, 92, 56, 0.1);
          background: #fff;
        }

        .input-with-icon select:disabled {
          background: #f3f4f6;
          color: #9ca3af;
          cursor: not-allowed;
        }

        .input-with-icon input[readonly] {
          background: #f3f4f6;
          color: #374151;
          cursor: not-allowed;
        }
        
        .input-with-icon textarea {
          padding: 10px 12px;
          resize: vertical;
          min-height: 80px;
        }
        
        .mb-3 { margin-bottom: 0; }
        
        .additional-info-box {
          margin-top: 8px;
          padding-top: 16px;
          border-top: 1px solid #e5e7eb;
        }
        
        .sub-heading {
          font-size: 0.95rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .m-0 { margin: 0; }
        
        .summary-sticky {
          position: sticky;
          top: 24px;
        }
        
        .order-summary-header {
          margin-bottom: 16px;
          padding-bottom: 12px;
          border-bottom: 2px solid #f0f4f0;
        }
        
        .order-summary-header h5 {
          font-size: 1rem;
          font-weight: 600;
          color: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0;
        }
        
        .summary-table-like {
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .table-row-head {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          font-weight: 600;
          color: #6b7280;
          padding-bottom: 12px;
          margin-bottom: 4px;
          border-bottom: 1px solid #f0f4f0;
        }

        .table-row-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          padding: 14px 0;
          border-bottom: 1px solid #f7faf8;
        }

        .prod-meta {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .prod-name {
          font-size: 0.88rem;
          font-weight: 500;
          color: #1a1a1a;
          line-height: 1.4;
        }

        .prod-qty {
          font-size: 0.78rem;
          color: #6b7280;
        }

        .prod-price {
          font-size: 0.88rem;
          font-weight: 600;
          color: #1a5c38;
          white-space: nowrap;
          flex-shrink: 0;
        }
        
        .calculations-segment {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 2px solid #e5e7eb;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .coupon-box {
          margin-bottom: 10px;
        }

        .coupon-input-row {
          display: flex;
          gap: 8px;
        }

        .coupon-input {
          flex: 1 1 auto;
          min-width: 0;
          border: 1.5px solid #e5e7eb;
          border-radius: 8px;
          padding: 8px 12px;
          font-size: 0.85rem;
          outline: none;
        }

        .coupon-input:focus {
          border-color: #1a5c38;
          box-shadow: 0 0 0 3px rgba(26, 92, 56, 0.1);
        }

        .coupon-apply-btn {
          background: #1a5c38;
          color: #fff;
          border: none;
          border-radius: 8px;
          padding: 8px 16px;
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .coupon-apply-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .coupon-applied-chip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          background: #f0f9f4;
          border: 1px solid #c3e6d0;
          border-radius: 8px;
          padding: 8px 12px;
        }

        .coupon-applied-label {
          font-size: 0.82rem;
          font-weight: 600;
          color: #1a5c38;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .coupon-remove-btn {
          background: none;
          border: none;
          color: #dc2626;
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          flex-shrink: 0;
          padding: 0;
        }

        .calc-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.85rem;
          color: #374151;
        }
        
        .calc-row .label {
          color: #6b7280;
        }
        
        .calc-row .value {
          font-weight: 500;
        }
        
        .text-green .value {
          color: #1a5c38;
        }
        
        .total-row {
          font-size: 1rem;
          font-weight: 700;
          padding-top: 8px;
          border-top: 2px solid #1a5c38;
          margin-top: 4px;
        }
        
        .total-row .label {
          color: #1a1a1a;
        }
        
        .total-row .value {
          color: #1a5c38;
          font-size: 1.1rem;
        }
      `}</style>
    </section>
  );
};

export default Checkout;