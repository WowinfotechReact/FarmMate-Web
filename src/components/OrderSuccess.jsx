"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { OrderListApi } from "@/services/Order/orderService";
import { getUserKeyID } from "@/helper/userSession";

const getOrderIdDisplay = (row) => {
  const id = row.OrderID ?? row.orderID;
  return id != null ? `AGRI-${String(id).padStart(4, "0")}` : "—";
};

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderIDParam = searchParams.get("OrderID") || null;
  const emailParam = searchParams.get("email") || null;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true);
      const userKeyID = getUserKeyID();
      const { data } = await OrderListApi({ userKeyID, pageNo: 0, pageSize: 1000 });
      if (data) {
        const list = Array.isArray(data.responseData?.data) ? data.responseData.data
          : Array.isArray(data.data) ? data.data
          : Array.isArray(data) ? data : [];
        const match = orderIDParam
          ? list.find(o => String(o.OrderID ?? o.orderID) === String(orderIDParam))
          : list[0];
        setOrder(match ?? null);
      }
      setLoading(false);
    };
    fetchOrder();
  }, [orderIDParam]);

  const orderReference = order
    ? getOrderIdDisplay(order)
    : orderIDParam
      ? getOrderIdDisplay({ OrderID: orderIDParam })
      : "—";

  const deliveryDate = (() => {
    const raw = order?.createdOn ?? order?.CreatedOn;
    if (!raw) return "To be confirmed";
    const d = new Date(raw);
    d.setDate(d.getDate() + 5); // estimate: 5 days from order date
    return d.toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" });
  })();

  const customerEmail =
    emailParam ?? order?.email ?? order?.Email ?? "your registered email";

  if (loading) {
    return (
      <section className="order-success-wrapper">
        <div className="success-card" style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ width: 48, height: 48, border: "4px solid #e8f5ee", borderTopColor: "#1a5c38", borderRadius: "50%", margin: "0 auto 16px", animation: "osSpin 0.8s linear infinite" }} />
          <p style={{ color: "#888" }}>Confirming your order…</p>
        </div>
        <style>{`@keyframes osSpin { to { transform: rotate(360deg); } }`}</style>
      </section>
    );
  }

  return (
    <section className="order-success-wrapper">
      <div className="success-card">

        {/* Animated Icon Header */}
        <div className="success-icon-animated">
          <div className="icon-pulse-ring"></div>
          <div className="icon-core">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
        </div>

        {/* Core Message */}
        <div className="success-header">
          <span className="success-badge">Payment Verified</span>
          <h2>Order Placed Successfully!</h2>
          <p>
            Thank you for your order.
            We have successfully received your order, and
            it is now being processed. You will be notified once it has been shipped.
          </p>
        </div>

        {/* Premium Order Metadata Grid */}
        <div className="order-meta-box">
          <div className="meta-row">
            <span className="meta-label">Order Reference</span>
            <span className="meta-value highlight-text">{orderReference}</span>
          </div>
          <div className="meta-divider"></div>
          <div className="meta-row">
            <span className="meta-label">Estimated Delivery</span>
            <span className="meta-value">{deliveryDate}</span>
          </div>
          <div className="meta-divider"></div>
          <div className="meta-row">
            <span className="meta-label">Confirmation Sent To</span>
            <span className="meta-value email-value">{customerEmail}</span>
          </div>
        </div>

        {/* Notice Info Box
        <div className="success-info-notice">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
          </svg>
          <p>You can track real-time dispatch updates of your Bio-Products directly via your partner dashboard portal.</p>
        </div>
        */}

        {/* Action Call-to-Buttons */}
        <div className="success-actions-group">
          <Link href="/profile" className="btn-primary-action">
            Track Your Order
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </Link>

          <Link href="/products" className="btn-secondary-action">
            Continue Shopping
          </Link>
        </div>

      </div>
    </section>
  );
}

export default function OrderSuccess() {
  return (
    <Suspense fallback={<div style={{ minHeight: 400 }} />}>
      <OrderSuccessContent />
    </Suspense>
  );
}