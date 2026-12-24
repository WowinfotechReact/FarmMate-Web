import axios from "axios";
import { GetApi, PostApi } from "../ApiMethod/index";
import { BASE_URL } from "@/baseurl/baseurl";

// Plain axios — no auth header, no 401 redirect
const publicGet = async (endpoint, params = {}) => {
  try {
    const res = await axios.get(`${BASE_URL}${endpoint}`, { params });
    return { data: res.data, error: null };
  } catch (err) {
    return { data: null, error: err.response?.data?.message || err.message };
  }
};

const publicPost = async (endpoint, body = {}) => {
  try {
    const res = await axios.post(`${BASE_URL}${endpoint}`, body, {
      headers: { "Content-Type": "application/json" },
    });
    return { data: res.data, error: null };
  } catch (err) {
    return { data: null, error: err.response?.data?.message || err.message };
  }
};

// ── PUBLIC (no auth) ──

// GET /api/product/product-webmodel?productKeyID=xxx
export const GetProductWebModelApi = async (productKeyID) => {
  return await publicGet("api/product/product-webmodel", { productKeyID });
};

// POST /api/product/product-weblist
export const ProductWebListApi = async ({
  pageNo = 0, pageSize = 1000, searchKeyword = "",
  categoryKeyID = "", cropKeyID = "", fromDate = null, toDate = null, isSeasonal,
  isTrending,
  isBestSeller
} = {}) => {
  return await publicPost("api/product/product-weblist", {
    pageNo, pageSize, searchKeyword, categoryKeyID, cropKeyID, fromDate, toDate, isSeasonal, isTrending, isBestSeller
  });
};

// ── ADMIN (auth via axiosInstance) ──

// POST /api/product/add-product
export const AddProductApi = async ({
  productKeyID = "", productName, categoryKeyID, cropKeyID, description,
  isSeasonal = 0, isTrending = 0, isBestSeller = 0,
}) => {
  return await PostApi("api/product/add-product", {
    productKeyID, productName, categoryKeyID, cropKeyID, description,
    isSeasonal, isTrending, isBestSeller,
  });
};

// POST /api/product/product-list
export const ProductListApi = async ({
  pageNo = 0, pageSize = 1000, searchKeyword = "",
  categoryKeyID = "", cropKeyID = "",
  isSeasonal = null, isTrending = null, isBestSeller = null,
  fromDate = null, toDate = null,
} = {}) => {
  return await PostApi("api/product/product-list", {
    pageNo, pageSize, searchKeyword, categoryKeyID, cropKeyID,
    isSeasonal, isTrending, isBestSeller, fromDate, toDate,
  });
};

// GET /api/product/product-model?productKeyID=xxx
export const GetProductModelApi = async (productKeyID) => {
  return await GetApi("api/product/product-model", { productKeyID });
};

// GET /api/product/change-status?productKeyID=xxx
export const ChangeProductStatusApi = async (productKeyID) => {
  return await GetApi("api/product/change-status", { productKeyID });
};