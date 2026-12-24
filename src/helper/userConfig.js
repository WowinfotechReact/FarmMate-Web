// Temporary static user credentials for development/testing
// TODO: Replace with actual auth user session when login is implemented

export const TEMP_USER_KEY_ID = "5f216d2f-696f-11f1-b930-040e3c421fd1";

// Token is read live from sessionStorage (set on admin login)
// so it never expires mid-session
export const getAuthToken = () => {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem("admin_token");
};