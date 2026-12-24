// src/services/WebsiteAuth/websiteAuthService.jsx
import { publicPost } from "../publicApi";

// POST /api/auth/users/sendOtp  (no auth)
export const SendOtpApi = async ({ phoneNo }) => {
  return await publicPost("api/auth/users/sendOtp", { phoneNo });
};

// POST /api/auth/users/verifyUserOtpLogin  (no auth)
// Response: { userID, userKeyID, firstName, lastName, phoneNo, email, token }
export const VerifyUserOtpLoginApi = async ({ phoneNo, otp }) => {
  return await publicPost("api/auth/users/verifyUserOtpLogin", { phoneNo, otp });
};