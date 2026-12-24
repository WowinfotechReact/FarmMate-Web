import axios from "axios";
import { GetApi, PostApi } from "../ApiMethod/index";
import { BASE_URL } from "@/baseurl/baseurl";

// Plain axios for public endpoints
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

// ── PUBLIC (no auth) — used on product details page ──

// POST /api/productSize/productSize-weblist  (public)
export const ProductSizeWebListApi = async ({
  pageNo = 0, pageSize = 1000, searchKeyword = "",
  productKeyID = "", productUnitKeyID = "",
  fromDate = null, toDate = null,
} = {}) => {
  return await publicPost("api/productSize/productSize-weblist", {
    pageNo, pageSize, searchKeyword, productKeyID, productUnitKeyID, fromDate, toDate,
  });
};

// POST /api/productSize/productSize-list  (admin)
export const ProductSizeListApi = async ({
  pageNo = 0, pageSize = 1000, searchKeyword = "",
  productKeyID = "", productUnitKeyID = "",
  fromDate = null, toDate = null,
} = {}) => {
  return await PostApi("api/productSize/productSize-list", {
    pageNo, pageSize, searchKeyword, productKeyID, productUnitKeyID, fromDate, toDate,
  });
};

// ── ADMIN (auth via axiosInstance) ──

// POST /api/productSize/add-productSize
export const AddProductSizeApi = async ({
  productSizeKeyID = null, productSize, productKeyID,
  productUnitKeyID, price, discountPercentage,
}) => {
  return await PostApi("api/productSize/add-productSize", {
    productSizeKeyID, productSize, productKeyID, productUnitKeyID, price, discountPercentage,
  });
};

// GET /api/productSize/productSize-model?productSizeKeyID=xxx
export const GetProductSizeModelApi = async (productSizeKeyID) => {
  return await GetApi("api/productSize/productSize-model", { productSizeKeyID });
};

// GET /api/productSize/change-status?productSizeKeyID=xxx
export const ChangeProductSizeStatusApi = async (productSizeKeyID) => {
  return await GetApi("api/productSize/change-status", { productSizeKeyID });
};