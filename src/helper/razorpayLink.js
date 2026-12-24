// src/helper/razorpayLink.js
// This uses Razorpay's Payment Link feature which works without server-side auth

import { RAZORPAY_KEY_ID } from "@/baseurl/baseurl";

export const createRazorpayPaymentLink = (amount, prefill = {}, notes = {}) => {
  // For testing, we'll use a mock payment link
  // In production, you would create this on the server
  return new Promise((resolve, reject) => {
    // Check if Razorpay SDK is loaded
    if (!window.Razorpay) {
      reject(new Error("Razorpay SDK not loaded"));
      return;
    }

    const options = {
      key: RAZORPAY_KEY_ID,
      amount: Math.round(amount * 100),
      currency: "INR",
      name: "Agri Search",
      description: "Order Payment",
      prefill: {
        name: prefill.name || "",
        email: prefill.email || "",
        contact: prefill.contact || "",
      },
      notes: notes,
      theme: {
        color: "#1a5c38",
      },
      // This is the key - we don't use order_id
      // Razorpay will create the payment session internally
      handler: function(response) {
        resolve({
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_signature: response.razorpay_signature,
        });
      },
      modal: {
        ondismiss: function() {
          reject(new Error("Payment cancelled"));
        }
      }
    };

    const rzp = new window.Razorpay(options);
    
    rzp.on('payment.failed', function(response) {
      reject(new Error(response.error?.description || "Payment failed"));
    });

    rzp.open();
  });
};