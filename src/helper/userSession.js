// src/helper/userSession.js
// Stores website user auth after OTP login
// Keys are separate from admin_token/admin_auth

const USER_TOKEN_KEY   = "user_token";
const USER_KEY_ID_KEY  = "user_key_id";
const USER_DATA_KEY    = "user_data";

export const saveUserSession = (responseData) => {
  if (typeof window === "undefined") return;
  // Handle: responseData = { data: { token, userKeyID } } OR { token, userKeyID }
  const d = responseData?.data ?? responseData;
  sessionStorage.setItem(USER_TOKEN_KEY,  d?.token      ?? "");
  sessionStorage.setItem(USER_KEY_ID_KEY, d?.userKeyID  ?? "");
  sessionStorage.setItem(USER_DATA_KEY,   JSON.stringify(d));
};

export const getUserToken   = () => typeof window !== "undefined" ? sessionStorage.getItem(USER_TOKEN_KEY)  || null : null;
export const getUserKeyID   = () => typeof window !== "undefined" ? sessionStorage.getItem(USER_KEY_ID_KEY) || null : null;
export const isUserLoggedIn = () => typeof window !== "undefined" ? !!sessionStorage.getItem(USER_TOKEN_KEY) : false;
export const clearUserSession = () => {
  if (typeof window === "undefined") return;
  [USER_TOKEN_KEY, USER_KEY_ID_KEY, USER_DATA_KEY].forEach(k => sessionStorage.removeItem(k));
};
export const getUserData = () => {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(sessionStorage.getItem(USER_DATA_KEY) || "null"); } catch { return null; }
};