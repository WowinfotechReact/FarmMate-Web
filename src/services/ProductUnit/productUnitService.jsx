import { GetApi, PostApi } from "../ApiMethod/index";
import { publicGet } from "../publicApi";

// ── PUBLIC ──
// GET /api/productUnit/productUnit-lookup  (used in public product size selector)
export const ProductUnitLookupApi = async () => {
  return await GetApi("api/productUnit/productUnit-lookup");
};

// ── ADMIN (auth) ──
// POST /api/productUnit/add-productUnit
export const AddProductUnitApi = async ({ productUnitKeyID = null, productUnit }) => {
  return await PostApi("api/productUnit/add-productUnit", { productUnitKeyID, productUnit });
};

// POST /api/productUnit/productUnit-list
export const ProductUnitListApi = async ({ pageNo = 0, pageSize = 1000, searchKeyword = "", fromDate = null, toDate = null } = {}) => {
  return await PostApi("api/productUnit/productUnit-list", { pageNo, pageSize, searchKeyword, fromDate, toDate });
};

// GET /api/productUnit/productUnit-model?productUnitKeyID=xxx
export const GetProductUnitModelApi = async (productUnitKeyID) => {
  return await GetApi("api/productUnit/productUnit-model", { productUnitKeyID });
};

// GET /api/productUnit/change-status?productUnitKeyID=xxx
export const ChangeProductUnitStatusApi = async (productUnitKeyID) => {
  return await GetApi("api/productUnit/change-status", { productUnitKeyID });
};