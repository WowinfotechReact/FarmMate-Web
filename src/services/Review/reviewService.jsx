// src/services/Review/reviewService.jsx
import axios from "axios";
import { publicPost } from "../publicApi";
import { getUserToken, getUserKeyID } from "@/helper/userSession";
import { BASE_URL } from "@/baseurl/baseurl";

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

// ── PUBLIC (no auth) ──
// POST /api/review/review-list
export const ReviewListApi = async ({
  pageNo = 0, pageSize = 100, productKeyID = "",
  userKeyID = "", searchKeyword = "", fromDate = null, toDate = null,
} = {}) => {
  return await publicPost("api/review/review-list", {
    pageNo, pageSize, productKeyID, userKeyID, searchKeyword, fromDate, toDate,
  });
};

// ── AUTH (user bearer token) ──
// POST /api/review/add-review
export const AddReviewApi = async ({
  reviewKeyID = "",
  userKeyID,
  productKeyID,
  reviewTitle,
  reviewContent,
  rating,
}) => {
  return await authPost("api/review/add-review", {
    reviewKeyID, userKeyID, productKeyID, reviewTitle, reviewContent, rating,
  });
};