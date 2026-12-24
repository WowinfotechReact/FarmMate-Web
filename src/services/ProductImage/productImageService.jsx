import { GetApi, PostApi, PostFormApi } from "../ApiMethod/index";
import { publicPost } from "../publicApi";

// ── PUBLIC ──
// POST /api/productImage/productImage-list  (used on public product details page)
export const ProductImageListApi = async ({ pageNo = 0, pageSize = 1000, productKeyID = "", searchKeyword = "", fromDate = null, toDate = null } = {}) => {
  return await PostApi("api/productImage/productImage-list", {
    pageNo, pageSize, productKeyID, searchKeyword, fromDate, toDate,
  });
};

// ── ADMIN (auth) ──
// POST /api/productImage/add-productImage  (multipart)
export const AddProductImageApi = async ({ productKeyID, productImageKeyID = null, productImages }) => {
  const formData = new FormData();
  formData.append("productKeyID", productKeyID);
  if (productImageKeyID) formData.append("productImageKeyID", productImageKeyID);
  if (productImages) formData.append("productImages", productImages);
  return await PostFormApi("api/productImage/add-productImage", formData);
};

// GET /api/productImage/productImage-model?productImageKeyID=xxx
export const GetProductImageModelApi = async (productImageKeyID) => {
  return await GetApi("api/productImage/productImage-model", { productImageKeyID });
};

// GET /api/productImage/change-status?productImageKeyID=xxx
export const ChangeProductImageStatusApi = async (productImageKeyID) => {
  return await GetApi("api/productImage/change-status", { productImageKeyID });
};