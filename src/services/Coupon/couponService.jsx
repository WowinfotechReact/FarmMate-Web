import axios from "axios";
import { GetApi, PostApi } from "../ApiMethod/index";
import { getUserToken } from "@/helper/userSession";
import { BASE_URL } from "@/baseurl/baseurl";

// Customer-facing coupon actions (e.g. validating a code in the cart) run under
// the website user's own session token, not the admin token axiosInstance sends.
const authPost = async (endpoint, body = {}) => {
  const token = getUserToken();
  try {
    const res = await axios.post(`${BASE_URL}${endpoint}`, body, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    return { data: res.data, error: null };
  } catch (err) {
    return {
      data: null,
      error: err.response?.data?.errorMessage || err.response?.data?.message || err.message,
    };
  }
};

// ── ADMIN (auth required — bearer) ──

// GET /api/coupon/generateCoupon
export const GenerateCouponApi = async () => {
  return await GetApi("api/coupon/generateCoupon");
};

// POST /api/coupon/add-coupon
export const AddCouponApi = async ({
  couponKeyID = "",
  generatedCoupon,
  userKeyID,
  couponValidAmount,
  expiryDate,
}) => {
  return await PostApi("api/coupon/add-coupon", {
    couponKeyID,
    generatedCoupon,
    userKeyID,
    couponValidAmount,
    expiryDate,
  });
};

// GET /api/coupon/coupon-model?couponKeyID=xxx
export const GetCouponModelApi = async (couponKeyID) => {
  return await GetApi("api/coupon/coupon-model", { couponKeyID });
};

// GET /api/coupon/change-status?couponKeyID=xxx
export const ChangeCouponStatusApi = async (couponKeyID) => {
  return await GetApi("api/coupon/change-status", { couponKeyID });
};

// POST /api/coupon/coupon-list
export const CouponListApi = async ({
  pageNo = 0,
  pageSize = 10,
  searchKeyword = "",
  userKeyID = "",
  fromDate = null,
  toDate = null,
} = {}) => {
  return await PostApi("api/coupon/coupon-list", {
    pageNo, pageSize, searchKeyword, userKeyID, fromDate, toDate,
  });
};

// ── WEBSITE (auth required — website user's own bearer token) ──

// POST /api/coupon/validateCoupon
export const ValidateCouponApi = async ({ couponCode, userKeyID }) => {
  return await authPost("api/coupon/validateCoupon", { couponCode, userKeyID });
};