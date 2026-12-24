import { GetApi, PostApi, PostFormApi } from "../ApiMethod/index";
import { publicGet, publicPost } from "../publicApi";

// ── PUBLIC ──

// GET /api/crop/crop-lookup  (used in public FreeConsultation form)
export const CropLookupApi = async () => {
  return await publicGet("api/crop/crop-lookup");
};

// POST /api/crop/crop-weblist  (public — used on website for crop listings)
export const CropWebListApi = async ({
  pageNo = 0,
  pageSize = 10,
  searchKeyword = "",
  fromDate = null,
  toDate = null,
} = {}) => {
  return await publicPost("api/crop/crop-weblist", {
    pageNo, pageSize, searchKeyword, fromDate, toDate,
  });
};

// ── ADMIN (auth) ──

// POST /api/crop/crop-list
export const CropListApi = async ({
  pageNo = 0,
  pageSize = 1000,
  searchKeyword = "",
  fromDate = null,
  toDate = null,
} = {}) => {
  return await PostApi("api/crop/crop-list", {
    pageNo, pageSize, searchKeyword, fromDate, toDate,
  });
};

// POST /api/crop/add-crop  (multipart — cropImage is a file)
export const AddCropApi = async ({ cropKeyID = "", crop, cropImage = null }) => {
  const formData = new FormData();
  formData.append("cropKeyID", cropKeyID ?? "");
  formData.append("crop", crop ?? "");
  if (cropImage) formData.append("cropImage", cropImage);
  return await PostFormApi("api/crop/add-crop", formData);
};

// GET /api/crop/crop-model?cropKeyID=xxx
export const GetCropModelApi = async (cropKeyID) => {
  return await GetApi("api/crop/crop-model", { cropKeyID });
};

// GET /api/crop/change-status?cropKeyID=xxx
export const ChangeCropStatusApi = async (cropKeyID) => {
  return await GetApi("api/crop/change-status", { cropKeyID });
};