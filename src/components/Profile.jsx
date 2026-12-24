"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { isUserLoggedIn, getUserKeyID, clearUserSession } from "@/helper/userSession";
import { GetProfileApi, UpdateProfileApi } from "@/services/Profile/profileService";
import { OrderWebListApi } from "@/services/Order/orderService";

const EMPTY_PROFILE = {
  firstName: "", lastName: "", businessName: "",
  country: "", streetAddress: "", city: "",
  postCode: "", email: "", phone: "",
  createdOn: "", updatedOn: "",
};

const ProfilePage = () => {
  const router = useRouter();
  const [activeTab, setActiveTab]     = useState("history");
  const [profileLoading, setProfileLoading] = useState(true);
  const [ordersLoading, setOrdersLoading]   = useState(false);
  const [saving, setSaving]           = useState(false);
  const [user, setUser]               = useState(EMPTY_PROFILE);
  const [editForm, setEditForm]       = useState(EMPTY_PROFILE);
  const [isEditing, setIsEditing]     = useState(false);
  const [orders, setOrders]           = useState([]);

  // Return modal state
  const [isModalOpen, setIsModalOpen]       = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [returnReason, setReturnReason]     = useState("");
  const [refundMethod, setRefundMethod]     = useState("");
  const [comments, setComments]             = useState("");
  const [bankName, setBankName]             = useState("");
  const [accountNumber, setAccountNumber]   = useState("");
  const [ifscCode, setIfscCode]             = useState("");

  // ── Auth guard ──
  useEffect(() => {
    if (!isUserLoggedIn()) {
      toast.error("Please log in to view your profile.");
      router.replace("/login");
    }
  }, [router]);

  // ── Fetch profile ──
  useEffect(() => {
    const fetchProfile = async () => {
      setProfileLoading(true);
      const { data, error } = await GetProfileApi();
      if (data && (data.statusCode === 200 || data.statusCode === 201)) {
        const d = data.responseData?.data ?? data.responseData ?? {};
        const profile = {
          firstName:    d.FirstName    ?? d.firstName    ?? "",
          lastName:     d.LastName     ?? d.lastName     ?? "",
          businessName: d.BusinessName ?? d.businessName ?? "",
          country:      d.Country      ?? d.country      ?? "",
          streetAddress:d.StreetAddress?? d.streetAddress?? "",
          city:         d.City         ?? d.city         ?? "",
          postCode:     d.PostCode     ?? d.postCode     ?? "",
          email:        d.Email        ?? d.email        ?? "",
          phone:        d.PhoneNo      ?? d.phoneNo      ?? "",
          createdOn:    d.CreatedOn    ?? d.createdOn    ?? "",
          updatedOn:    d.UpdatedOn    ?? d.updatedOn    ?? "",
        };
        setUser(profile);
        setEditForm(profile);
      }
      setProfileLoading(false);
    };
    if (isUserLoggedIn()) fetchProfile();
  }, []);

  // ── Fetch orders ──
  useEffect(() => {
    const fetchOrders = async () => {
      if (activeTab !== "history") return;
      setOrdersLoading(true);
      const { data } = await OrderWebListApi({ userKeyID: getUserKeyID(), pageNo: 0, pageSize: 100 });
      if (data && (data.statusCode === 200 || data.statusCode === 201)) {
        const list = Array.isArray(data.responseData?.data) ? data.responseData.data
          : Array.isArray(data.responseData) ? data.responseData : [];
        setOrders(list);
      }
      setOrdersLoading(false);
    };
    if (isUserLoggedIn()) fetchOrders();
  }, [activeTab]);

  // ── Update profile ──
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    
    // Validate email is not empty
    if (!editForm.email || editForm.email.trim() === "") {
      toast.error("Email address is required.");
      return;
    }
    
    // Validate email format (basic check)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editForm.email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    
    // Validate phone is not empty
    if (!editForm.phone || editForm.phone.trim() === "") {
      toast.error("Phone number is required.");
      return;
    }
    
    // Validate phone number (basic check for 10 digits)
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(editForm.phone.replace(/\s/g, ''))) {
      toast.error("Please enter a valid 10-digit phone number.");
      return;
    }
    
    setSaving(true);
    const { data, error } = await UpdateProfileApi({
      userKeyID:    getUserKeyID(),
      firstName:    editForm.firstName,
      lastName:     editForm.lastName,
      businessName: editForm.businessName,
      country:      editForm.country,
      streetAddress:editForm.streetAddress,
      city:         editForm.city,
      postCode:     editForm.postCode,
      email:        editForm.email,
      phoneNo:      editForm.phone,
    });
    if (data && (data.statusCode === 200 || data.statusCode === 201)) {
      const updatedUser = { 
        ...user, 
        ...editForm,
        createdOn: user.createdOn,
        updatedOn: new Date().toISOString()
      };
      setUser(updatedUser);
      setIsEditing(false);
      toast.success(data.message ?? "Profile updated successfully!");
    } else {
      toast.error(data?.errorMessage ?? error ?? "Failed to update profile.");
    }
    setSaving(false);
  };

  const handleLogout = () => {
    clearUserSession();
    router.push("/login");
  };

  const handleOpenReturnModal = (orderId) => { setSelectedOrderId(orderId); setIsModalOpen(true); };
  const handleReturnSubmit = (e) => {
    e.preventDefault();
    toast.success(`Return request for Order ${selectedOrderId} submitted!`);
    setIsModalOpen(false); setReturnReason(""); setRefundMethod(""); setComments("");
    setBankName(""); setAccountNumber(""); setIfscCode("");
  };

  const fmt = (val) => val ? new Date(val).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" }) : "—";
  const fmtDateTime = (val) => val ? new Date(val).toLocaleString("en-IN", { 
    day:"2-digit", 
    month:"short", 
    year:"numeric",
    hour: "2-digit",
    minute: "2-digit"
  }) : "—";
  const fmtAmt = (val) => val != null ? `₹${Number(val).toLocaleString("en-IN")}` : "—";
  const joinDate = user.createdOn ? new Date(user.createdOn).toLocaleDateString("en-IN", { month:"long", year:"numeric" }) : "—";

  const orderStatusClass = (status) => {
    const s = String(status ?? "").toLowerCase().replace(/\s+/g, "");
    if (s === "delivered") return "text-success bg-success-light";
    if (s === "shipped" || s === "processing" || s === "orderplaced") return "text-warning bg-warning-light";
    if (s === "cancelled") return "text-danger bg-danger-light";
    return "text-gray-600 bg-light";
  };

  return (
    <div className="profile-page py-40 bg-light position-relative" style={{ minHeight: "100vh" }}>
      <div className="container">
        <div className="row g-4">

          {/* ── Left Sidebar ── */}
          <div className="col-lg-4">
            <div className="bg-white p-24 rounded-24 shadow-sm border text-center mb-24">
              <div className="position-relative d-inline-block mb-16">
                <div className="rounded-circle border border-4 border-success-light overflow-hidden d-flex align-items-center justify-content-center bg-success-light h-120 w-120 mx-auto">
                  <span className="text-2xl fw-bold text-success-600">
                    {(user.firstName?.charAt(0) ?? "").toUpperCase()}{(user.lastName?.charAt(0) ?? "").toUpperCase()}
                  </span>
                </div>
              </div>
              {profileLoading ? (
                <div style={{ height: 20, width: 140, borderRadius: 6, background: "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)", backgroundSize: "200% 100%", animation: "pShimmer 1.2s infinite", margin: "0 auto 8px" }} />
              ) : (
                <>
                  <div className="d-flex align-items-center justify-content-center gap-8 mb-4">
                    <h5 className="mb-0 fw-bold text-gray-900">{user.firstName} {user.lastName}</h5>
                    <button
                      onClick={() => { setActiveTab("info"); setIsEditing(true); }}
                      title="Edit Profile"
                      style={{ background: "none", border: "none", cursor: "pointer", color: "#1a5c38", fontSize: "1rem", padding: 0, display: "flex", alignItems: "center" }}
                    >
                      <i className="ph ph-pencil-simple" />
                    </button>
                  </div>
                  <span className="badge bg-success text-white px-12 py-6 rounded-pill text-xs">Member Since: {joinDate}</span>
                </>
              )}

              <hr className="my-24 text-gray-200" />

              <div className="text-start d-flex flex-column gap-8">
                {[
                  { id: "info",    icon: "👤", label: "Personal Information" },
                  { id: "history", icon: "📜", label: "Order History" },
                ].map(tab => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                    className={`w-100 border-0 d-flex align-items-center gap-12 p-12 rounded-12 transition-all text-start ${activeTab === tab.id ? "bg-success text-white fw-bold" : "bg-transparent text-gray-700"}`}>
                    <span className="text-md">{tab.icon}</span>
                    <span className="text-sm">{tab.label}</span>
                  </button>
                ))}
                <button onClick={handleLogout}
                  className="w-100 border-0 d-flex align-items-center gap-12 p-12 rounded-12 transition-all text-start bg-transparent text-danger">
                  <span className="text-md">🚪</span>
                  <span className="text-sm">Logout</span>
                </button>
              </div>
            </div>
          </div>

          {/* ── Right Content ── */}
          <div className="col-lg-8">

            {/* Personal Information Tab */}
            {activeTab === "info" && (
              <div className="bg-white p-24 rounded-24 shadow-sm border mb-24">
                <div className="d-flex justify-content-between align-items-center mb-24 border-bottom pb-12">
                  <h6 className="mb-0 fw-bold text-gray-900">👤 Personal & Business Information</h6>
                  {!isEditing && (
                    <button onClick={() => setIsEditing(true)}
                      className="btn btn-sm btn-outline-success rounded-pill px-16">
                      ✏️ Edit
                    </button>
                  )}
                </div>

                {profileLoading ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} style={{ height: 16, borderRadius: 6, background: "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)", backgroundSize: "200% 100%", animation: "pShimmer 1.2s infinite" }} />
                    ))}
                  </div>
                ) : isEditing ? (
                  <form onSubmit={handleSaveProfile} noValidate>
                    <div className="row g-20">
                      {[
                        { label: "First Name *",    key: "firstName",    col: "col-sm-6" },
                        { label: "Last Name *",     key: "lastName",     col: "col-sm-6" },
                        { label: "Business Name",   key: "businessName", col: "col-12" },
                        { label: "Country",         key: "country",      col: "col-12" },
                        { label: "Street Address",  key: "streetAddress",col: "col-12" },
                        { label: "Town / City",     key: "city",         col: "col-sm-6" },
                        { label: "Postcode / ZIP",  key: "postCode",     col: "col-sm-6" },
                        { label: "Email Address *", key: "email",        col: "col-sm-6" },
                        { label: "Phone Number *",  key: "phone",        col: "col-sm-6" },
                      ].map(f => (
                        <div key={f.key} className={`${f.col} mb-16`}>
                          <label className="form-label text-xs fw-semibold text-gray-500 mb-4">{f.label}</label>
                          <input
                            type={f.key === "email" ? "email" : f.key === "phone" ? "tel" : "text"}
                            className="form-control text-sm"
                            value={editForm[f.key] ?? ""}
                            onChange={e => setEditForm(p => ({ ...p, [f.key]: e.target.value.replace(/^\s+/, "") }))}
                            required={f.key === "email" || f.key === "phone"}
                            placeholder={f.key === "phone" ? "Enter 10-digit number" : ""}
                          />
                          {(f.key === "email" || f.key === "phone") && (
                            <div className="text-xs text-muted mt-4">
                              <span className="text-danger">*</span> Required field
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="d-flex gap-12 pt-16 border-top mt-16">
                      <button 
                        type="button" 
                        onClick={() => { setIsEditing(false); setEditForm(user); }}
                        style={{ 
                          flex: 1,
                          padding: "10px 16px",
                          backgroundColor: "#f8f9fa",
                          color: "#000000",
                          border: "2px solid #332f2f",
                          borderRadius: "12px",
                          fontSize: "14px",
                          fontWeight: "700",
                          cursor: "pointer"
                        }}
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        disabled={saving}
                        className="btn btn-success rounded-12 py-10 text-sm fw-bold text-white"
                        style={{ flex: 1 }}
                      >
                        {saving ? "Saving…" : "Save Changes"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="row g-20">
                      {[
                        { label: "First Name",    val: user.firstName,     col: "col-sm-6" },
                        { label: "Last Name",     val: user.lastName,      col: "col-sm-6" },
                        { label: "Business Name", val: user.businessName,  col: "col-12" },
                        { label: "Country",       val: user.country,       col: "col-12" },
                        { label: "Street Address",val: user.streetAddress, col: "col-12" },
                        { label: "Town / City",   val: user.city,          col: "col-sm-6" },
                        { label: "Postcode / ZIP",val: user.postCode,      col: "col-sm-6" },
                        { label: "Email",         val: user.email,         col: "col-sm-6" },
                        { label: "Phone",         val: user.phone,         col: "col-sm-6" },
                      ].map(f => (
                        <div key={f.label} className={`${f.col} mb-16`}>
                          <label className="form-label text-xs fw-semibold text-gray-500 mb-4">{f.label}</label>
                          <p className="form-control-plaintext text-sm fw-medium text-gray-900 border-bottom px-4">{f.val || "—"}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Order History Tab */}
            {activeTab === "history" && (
              <div className="d-flex flex-column gap-4">
                <div className="bg-white p-24 rounded-24 shadow-sm border mb-16">
                  <h6 className="mb-0 fw-bold text-gray-900">📜 Order History</h6>
                </div>

                {ordersLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="bg-white p-24 rounded-24 shadow-sm border mb-16">
                      <div style={{ height: 16, borderRadius: 6, background: "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)", backgroundSize: "200% 100%", animation: "pShimmer 1.2s infinite", marginBottom: 12 }} />
                      <div style={{ height: 12, width: "60%", borderRadius: 6, background: "linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%)", backgroundSize: "200% 100%", animation: "pShimmer 1.2s infinite" }} />
                    </div>
                  ))
                ) : orders.length === 0 ? (
                  <div className="bg-white p-40 rounded-24 shadow-sm border text-center text-gray-400">
                    <i className="ph ph-package" style={{ fontSize: "2.5rem", display: "block", marginBottom: 12, color: "#ccc" }} />
                    No orders found.
                  </div>
                ) : orders.map((order) => {
                  const orderKeyID   = order.OrderKeyID   ?? order.orderKeyID;
                  const orderCode    = order.OrderKeyID?.slice(0,8).toUpperCase() ?? orderKeyID?.slice(0,8);
                  const status       = order.OrderStatusText ?? order.orderStatusText ?? "Order Placed";
                  const placedOn     = order.OrderDate    ?? order.CreatedOn  ?? order.createdOn;
                  const total        = order.FinalAmount  ?? order.finalAmount;
                  const address      = order.OrderAddress ?? order.orderAddress ?? "—";
                  const items        = order.OrderItems   ?? order.orderItems  ?? [];

                  return (
                    <div key={orderKeyID} className="bg-white p-24 rounded-24 shadow-sm border mb-24">
                      <div className="d-flex flex-wrap justify-content-between align-items-center pb-16 mb-16 border-bottom gap-12">
                        <div>
                          <span className="text-xs text-gray-500 d-block">Order ID</span>
                          <span className="text-sm fw-bold text-main-600">{orderCode}</span>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500 d-block">Placed On</span>
                          <span className="text-sm fw-medium text-gray-800">{fmt(placedOn)}</span>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500 d-block">Total</span>
                          <span className="text-sm fw-bold text-success">{fmtAmt(total)}</span>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500 d-block">Status</span>
                          <span className={`px-12 py-4 rounded-pill text-xs fw-medium ${orderStatusClass(status)}`}>
                            {status}
                          </span>
                        </div>
                      </div>

                      {items.length > 0 && (
                        <div className="mb-16">
                          <span className="text-xs fw-bold text-gray-400 d-block mb-8 uppercase tracking-wider">Items Ordered</span>
                          <div className="table-responsive">
                            <table className="table table-sm table-borderless align-middle mb-0">
                              <tbody>
                                {items.map((item, idx) => {
                                  const name  = item.productName  ?? item.ProductName  ?? "Product";
                                  const qty   = item.quantity     ?? item.Quantity     ?? 1;
                                  const price = item.finalUnitPrice ?? item.FinalUnitPrice ?? item.price ?? item.Price;
                                  const size  = item.productSize && item.productUnit ? `${item.productSize} ${item.productUnit}` : "";
                                  return (
                                    <tr key={idx} className="border-bottom-dashed">
                                      <td className="py-8 text-sm fw-medium text-gray-800">
                                        {name}
                                        {size && <span className="text-xs text-gray-400 ms-4">({size})</span>}
                                      </td>
                                      <td className="py-8 text-sm text-gray-500 text-center">Qty: {qty}</td>
                                      <td className="py-8 text-sm fw-bold text-gray-900 text-end">{fmtAmt(price)}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      <div className="row g-16 pt-12 border-top align-items-start">
                        <div className="col-md-7">
                          <span className="text-xs fw-bold text-gray-400 d-block mb-4 uppercase tracking-wider">Shipping Address</span>
                          <p className="text-xs text-gray-600 lh-base mb-0">{address}</p>
                        </div>
                        <div className="col-md-5 bg-light p-12 rounded-16">
                          <div className="d-flex justify-content-between text-xs mb-4 text-gray-600">
                            <span>Subtotal:</span>
                            <span>{fmtAmt(order.SubTotal ?? order.subTotal)}</span>
                          </div>
                          <div className="d-flex justify-content-between text-xs mb-4 text-gray-600">
                            <span>Shipping:</span>
                            <span>{fmtAmt(order.Shipping ?? order.shipping ?? 0)}</span>
                          </div>
                          <div className="d-flex justify-content-between text-xs mb-4 text-gray-600">
                            <span>GST:</span>
                            <span>{fmtAmt(order.GST ?? order.gst ?? 0)}</span>
                          </div>
                          <div className="d-flex justify-content-between text-xs mb-4 text-gray-600">
                            <span>Coupon:</span>
                            <span>-{fmtAmt(order.CouponAmount ?? order.couponAmount ?? 0)}</span>
                          </div>
                          <div className="d-flex justify-content-between text-sm fw-bold border-top pt-4 text-gray-900">
                            <span>Total:</span>
                            <span className="text-success">{fmtAmt(total)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Return Modal */}
      {isModalOpen && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{ zIndex: 9999, backgroundColor: "rgba(15,23,42,0.6)", backdropFilter: "blur(6px)" }}>
          <div className="bg-white rounded-24 shadow-lg border-0 p-24 w-100 m-16 position-relative"
            style={{ maxWidth: "520px", maxHeight: "90vh", overflowY: "auto" }}>
            <div className="d-flex justify-content-between align-items-start border-bottom pb-16 mb-20">
              <div>
                <h5 className="mb-4 fw-bold text-gray-900">🔄 Return & Refund Request</h5>
                <p className="text-xs text-gray-500 mb-0">Order ID: <strong className="text-success">{selectedOrderId}</strong></p>
              </div>
              <button type="button" onClick={() => setIsModalOpen(false)}
                className="border-0 bg-light text-gray-500 rounded-circle d-flex align-items-center justify-content-center"
                style={{ width: 32, height: 32, cursor: "pointer", fontSize: 14 }}>✕</button>
            </div>
            <form onSubmit={handleReturnSubmit}>
              <div className="mb-20">
                <label className="form-label text-xs fw-bold text-gray-700 mb-8 d-block">Reason for Return *</label>
                <select required value={returnReason} onChange={e => setReturnReason(e.target.value)}
                  className="form-select text-sm p-12 rounded-12 border border-gray-200 w-100">
                  <option value="">-- Please Select --</option>
                  <option value="damaged">Damaged / Defective Item</option>
                  <option value="wrong_item">Wrong Product Delivered</option>
                  <option value="poor_quality">Poor Quality</option>
                  <option value="expired">Expired Product</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="mb-20">
                <label className="form-label text-xs fw-bold text-gray-700 mb-8 d-block">Preferred Refund Method *</label>
                <div className="d-flex gap-12">
                  {["bank", "original"].map(m => (
                    <label key={m} className={`flex-fill border p-12 rounded-12 d-flex align-items-center gap-10 cursor-pointer ${refundMethod === m ? "border-success bg-success-light text-success fw-bold" : "bg-light border-gray-100"}`}>
                      <input type="radio" name="refund_method" value={m} required checked={refundMethod === m} onChange={() => setRefundMethod(m)} style={{ accentColor: "#198754" }} />
                      <span className="text-sm">{m === "bank" ? "🏦 Bank Account" : "💳 Original Source"}</span>
                    </label>
                  ))}
                </div>
              </div>
              {refundMethod === "bank" && (
                <div className="p-16 rounded-16 bg-light border border-dashed mb-20 row g-12 mx-0">
                  <div className="col-12 px-4"><input type="text" required placeholder="Bank Name" value={bankName} onChange={e => setBankName(e.target.value.replace(/^\s+/, ""))} className="form-control text-xs p-10 rounded-8" /></div>
                  <div className="col-sm-6 px-4"><input type="text" required placeholder="Account Number" value={accountNumber} onChange={e => setAccountNumber(e.target.value.replace(/^\s+/, ""))} className="form-control text-xs p-10 rounded-8" /></div>
                  <div className="col-sm-6 px-4"><input type="text" required placeholder="IFSC Code" value={ifscCode} onChange={e => setIfscCode(e.target.value.replace(/^\s+/, ""))} className="form-control text-xs p-10 rounded-8" /></div>
                </div>
              )}
              <div className="mb-24">
                <label className="form-label text-xs fw-bold text-gray-700 mb-8 d-block">Additional Comments</label>
                <textarea rows="3" value={comments} onChange={e => setComments(e.target.value.replace(/^\s+/, ""))} placeholder="Tell us more..." className="form-control text-sm p-12 rounded-12 w-100" style={{ resize: "none" }} />
              </div>
              <div className="d-flex gap-12 border-top pt-16">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-light flex-fill rounded-12 py-12 text-sm fw-bold border border-gray-200">Cancel</button>
                <button type="submit" className="btn btn-success flex-fill rounded-12 py-12 text-sm fw-bold text-white">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ToastContainer position="top-right" autoClose={3000} theme="colored" />

      <style>{`
        @keyframes pShimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
      `}</style>
    </div>
  );
};

export default ProfilePage;