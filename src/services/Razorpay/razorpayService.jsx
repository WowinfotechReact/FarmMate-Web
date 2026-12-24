import { publicPost } from "../publicApi";

// POST /api/razorpay/create-order  (public — creates a Razorpay order server-side)
export const CreateRazorpayOrderApi = async ({ amount, receipt }) => {
  return await publicPost("api/razorpay/create-order", { amount, receipt });
};

// POST /api/razorpay/verify-payment  (public — verifies signature server-side)
export const VerifyRazorpayPaymentApi = async ({ userKeyID, paymentId, orderId, signature, paymentAmount }) => {
  return await publicPost("api/razorpay/verify-payment", {
    userKeyID, paymentId, orderId, signature, paymentAmount,
  });
};