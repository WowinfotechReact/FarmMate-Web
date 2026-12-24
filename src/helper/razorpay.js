// src/helper/razorpay.js
// Client-side only Razorpay payment integration
// This uses Razorpay's Checkout.js without server-side order creation

import { getUserKeyID } from "@/helper/userSession";
import { RAZORPAY_KEY_ID } from "@/baseurl/baseurl";

// Public key — safe to expose client-side (must use NEXT_PUBLIC_ prefix)
// Sourced from baseurl.jsx, which falls back to a hardcoded key if the
// env var isn't picked up (e.g. missing/misconfigured on Vercel).
export const RAZORPAY_KEY = RAZORPAY_KEY_ID;

/**
 * Generates a unique receipt ID
 */
const generateReceiptId = () => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `rcpt_${timestamp}_${random}`;
};

/**
 * Dynamically loads the Razorpay checkout script (once).
 */
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    // Check if we're in browser environment
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }

    // Check if already loaded
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    // Check if script tag already exists
    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );

    if (existingScript) {
      // If script exists but not loaded yet, wait for it
      if (
        existingScript.readyState === "complete" ||
        existingScript.readyState === "loaded"
      ) {
        resolve(true);
        return;
      }

      existingScript.addEventListener("load", () => resolve(true));
      existingScript.addEventListener("error", () => resolve(false));
      return;
    }

    // Create and load the script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    script.onload = () => {
      resolve(true);
    };

    script.onerror = () => {
      console.error("❌ Failed to load Razorpay script");
      resolve(false);
    };

    document.body.appendChild(script);
  });
};

/**
 * Validates the Razorpay configuration
 */
const validateConfig = (amount, onFailure) => {
  if (!RAZORPAY_KEY) {
    onFailure?.({
      description:
        "Payment gateway is not configured. Please check your Razorpay key.",
      code: "MISSING_KEY",
    });
    return false;
  }

  if (RAZORPAY_KEY.startsWith("rzp_test_") === false) {
    console.warn("⚠️ Using Razorpay test key. For production, use a live key.");
  }

  if (!amount || amount <= 0) {
    onFailure?.({
      description: "Invalid payment amount.",
      code: "INVALID_AMOUNT",
    });
    return false;
  }

  return true;
};

/**
 * Starts the Razorpay payment flow
 *
 * @param {Object} params - Payment parameters
 * @param {number} params.amount - Amount in rupees (e.g., 100 for ₹100)
 * @param {string} params.name - Business/store name shown in modal
 * @param {string} params.description - Payment description
 * @param {Object} params.prefill - Prefill customer details { name, email, contact }
 * @param {Object} params.notes - Custom metadata
 * @param {Function} params.onSuccess - Called on successful payment
 * @param {Function} params.onFailure - Called on payment failure
 * @param {Function} params.onDismiss - Called when user closes modal
 * @param {Object} params.theme - Theme configuration { color, hide_topbar? }
 * @param {string} params.modalTitle - Custom modal title
 * @param {Object} params.imageConfig - { src, width, height }
 *
 * @returns {Object|null} Razorpay instance or null if initialization fails
 */
export const startRazorpayPayment = async ({
  amount,
  name = "Agri Search (India) Pvt. Ltd.",
  description = "Order Payment",
  prefill = {},
  notes = {},
  onSuccess,
  onFailure,
  onDismiss,
  theme = { color: "#1a5c38" },
  modalTitle,
  imageConfig = {},
  razorpayOrderID,
}) => {
  // ── 1. Validate configuration ──
  if (!validateConfig(amount, onFailure)) {
    return null;
  }

  // ── 2. Load Razorpay script ──
  const scriptLoaded = await loadRazorpayScript();
  if (!scriptLoaded) {
    onFailure?.({
      description:
        "Unable to load payment gateway. Please check your internet connection.",
      code: "SCRIPT_LOAD_ERROR",
    });
    return null;
  }

  // ── 3. Prepare payment options ──
  const userKeyID = getUserKeyID();
  const receiptId = generateReceiptId();

  // Format amount to paise (Razorpay expects amount in paise)
  const amountInPaise = Math.round(amount * 100);

  // Build prefill data
  const prefillData = {
    name: prefill.name || "",
    email: prefill.email || "",
    contact: prefill.contact || "",
    ...prefill,
  };

  // Build notes with additional metadata
  const notesData = {
    userKeyID: userKeyID || "",
    receiptId: receiptId,
    orderAmount: amount,
    orderCurrency: "INR",
    ...notes,
  };

  // ── 4. Create Razorpay options ──
  const options = {
    // Key configuration
    key: RAZORPAY_KEY,
    amount: amountInPaise,
    currency: "INR",
    order_id: razorpayOrderID,

    // Display configuration
    name: name,
    description: description,
    image: imageConfig.src || "",

    // Prefill customer details
    prefill: prefillData,

    // Custom notes
    notes: notesData,

    // Theme configuration
    theme: {
      color: theme.color || "#1a5c38",
      hide_topbar: theme.hide_topbar || false,
    },

    // Modal configuration
    modal: {
      ondismiss: function () {
        onDismiss?.();
      },
      escape: true, // Allow closing with escape key
      backdropclose: true, // Allow closing by clicking backdrop
    },

    // ── 5. Success handler ──
    handler: function (response) {
      // IMPORTANT: In production, you MUST verify this on the server
      // This is for testing/demo purposes only
      onSuccess?.({
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_order_id: response.razorpay_order_id || `order_${Date.now()}`,
        razorpay_signature: response.razorpay_signature,
        // Include additional response data for reference
        ...response,
      });
    },
  };

  // ── 6. Initialize and open Razorpay ──
  try {
    const rzp = new window.Razorpay(options);

    // ── 7. Handle payment failure event ──
    rzp.on("payment.failed", function (response) {
      // Log the FULL raw response first — response.error can be empty/undefined
      // even on a real failure (e.g. wrong test-mode card data), so logging only
      // response.error hides what actually happened.
      console.error(
        "❌ Payment failed (raw response):",
        JSON.stringify(response, null, 2),
      );
      console.error("❌ Payment failed:", {
        error: response.error,
        metadata: response.metadata,
      });

      const errorDescription =
        response.error?.description ||
        response.error?.reason ||
        "Payment failed. This usually means invalid test card/UPI details were entered — see console for the raw response, or use the official Razorpay test data.";

      onFailure?.({
        description: errorDescription,
        code: response.error?.code || "PAYMENT_FAILED",
        details: response.error || response,
        paymentId: response.error?.payment_id || response.payment_id,
      });
    });

    // ── 8. Open payment modal ──
    rzp.open();

    // ── 9. Return instance for potential cleanup ──
    return rzp;
  } catch (error) {
    console.error("❌ Error initializing Razorpay:", {
      message: error.message,
      stack: error.stack,
    });

    onFailure?.({
      description: error.message || "Failed to initialize payment gateway.",
      code: "INITIALIZATION_ERROR",
      details: error,
    });

    return null;
  }
};

/**
 * Creates a Razorpay payment using the simplest approach
 * This is a convenience wrapper around startRazorpayPayment
 *
 * @param {Object} params - Same parameters as startRazorpayPayment
 * @returns {Promise} Promise that resolves with payment response or rejects with error
 */
export const createRazorpayPayment = (params) => {
  return new Promise((resolve, reject) => {
    const { onSuccess, onFailure, onDismiss, ...rest } = params;

    // Start the payment flow
    startRazorpayPayment({
      ...rest,
      onSuccess: (response) => {
        resolve(response);
        onSuccess?.(response);
      },
      onFailure: (error) => {
        reject(error);
        onFailure?.(error);
      },
      onDismiss: () => {
        reject(new Error("Payment cancelled by user"));
        onDismiss?.();
      },
    });
  });
};

/**
 * Checks if Razorpay is available and configured
 */
export const isRazorpayAvailable = () => {
  return !!(typeof window !== "undefined" && window.Razorpay);
};

/**
 * Gets Razorpay key ID (public)
 */
export const getRazorpayKey = () => RAZORPAY_KEY;

/**
 * Formats amount for display
 */
export const formatAmount = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Checks if using test mode
 */
export const isTestMode = () => {
  return RAZORPAY_KEY?.startsWith("rzp_test_") ?? false;
};

// ── Default export ──
export default {
  startRazorpayPayment,
  createRazorpayPayment,
  isRazorpayAvailable,
  getRazorpayKey,
  formatAmount,
  isTestMode,
  RAZORPAY_KEY,
};
