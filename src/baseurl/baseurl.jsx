import axios from "axios";
// UAT
// const BASE_URL = "https://api.agrisearch.wowinfosolutions.com/";
// Local
// const BASE_URL = "http://localhost:5000/";
// Production
const BASE_URL = "https://api.agrisearchkerala.com/";

// ── Razorpay public key ──
const RAZORPAY_KEY_ID =
  process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_vv1FCZvuDRF6lQ";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ── Request interceptor — attach token from sessionStorage to every request ──
axiosInstance.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = sessionStorage.getItem("admin_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor — on 401 clear session and redirect to login ──
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("admin_auth");
        sessionStorage.removeItem("admin_token");
        sessionStorage.removeItem("admin_user");
        // window.location.href = "/";
      }
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
export { BASE_URL, RAZORPAY_KEY_ID };
