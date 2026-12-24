import { GetApi, PostApi } from "../ApiMethod/index";
import { publicGet } from "../publicApi";

// ── ADMIN (auth required — verifyToken on backend) ──

// POST /api/category/add-category
export const AddCategoryApi = async ({ categoryKeyID = null, category }) => {
  return await PostApi("api/category/add-category", {
    categoryKeyID, category,
  });
};

// POST /api/category/category-list
export const CategoryListApi = async ({ pageNo = 0, pageSize = 10, searchKeyword = "", fromDate = null, toDate = null } = {}) => {
  return await PostApi("api/category/category-list", {
    pageNo, pageSize, searchKeyword, fromDate, toDate,
  });
};

// GET /api/category/category-model?categoryKeyID=xxx
export const GetCategoryModelApi = async (categoryKeyID) => {
  return await GetApi("api/category/category-model", { categoryKeyID });
};

// GET /api/category/change-status?categoryKeyID=xxx
export const ChangeCategoryStatusApi = async (categoryKeyID) => {
  return await GetApi("api/category/change-status", { categoryKeyID });
};

// ── PUBLIC (no auth — no verifyToken on backend) ──

// GET /api/category/category-lookup
export const CategoryLookupApi = async () => {
  return await publicGet("api/category/category-lookup");
};