import { GetApi, PostApi, PostFormApi } from "../ApiMethod/index";
import { publicPost } from "../publicApi";

// ── PUBLIC ──
// POST /api/banner/banner-weblist  (public — no auth)
export const BannerWebListApi = async ({ pageNo = 0, pageSize = 10, searchKeyword = "", fromDate = null, toDate = null } = {}) => {
  return await publicPost("api/banner/banner-weblist", { pageNo, pageSize, searchKeyword, fromDate, toDate });
};

// ── ADMIN (auth) ──
// POST /api/banner/banner-list
export const BannerListApi = async ({ pageNo = 0, pageSize = 1000, searchKeyword = "", fromDate = null, toDate = null } = {}) => {
  return await PostApi("api/banner/banner-list", { pageNo, pageSize, searchKeyword, fromDate, toDate });
};

// POST /api/banner/add-banner  (multipart)
export const AddBannerApi = async ({ bannerKeyID = null, bannerTitle, ctaLabel, bannerImage = null }) => {
  const formData = new FormData();
  if (bannerKeyID) formData.append("bannerKeyID", bannerKeyID);
  formData.append("bannerTitle", bannerTitle ?? "");
  formData.append("ctaLabel", ctaLabel ?? "");
  if (bannerImage) formData.append("bannerImage", bannerImage);
  return await PostFormApi("api/banner/add-banner", formData);
};

// GET /api/banner/banner-model?bannerKeyID=xxx
export const GetBannerModelApi = async (bannerKeyID) => {
  return await GetApi("api/banner/banner-model", { bannerKeyID });
};

// GET /api/banner/change-status?bannerKeyID=xxx
export const ChangeBannerStatusApi = async (bannerKeyID) => {
  return await GetApi("api/banner/change-status", { bannerKeyID });
};