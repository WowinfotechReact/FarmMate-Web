// src/services/OfferSection/offerSectionService.jsx
import { GetApi, PostApi, PostFormApi } from "../ApiMethod/index";
import { publicGet } from "../publicApi";

// ── PUBLIC ──
export const GetActiveOfferApi = async () => {
  return await publicGet("api/offer/active-offer");
};

// ── ADMIN ──

// POST /api/offer/add-offer  (multipart — up to 3 images)
// Confirmed fields from V13: offerSectionKeyID, offerSectionImage1/2/3, cta, offerAmount, offerTitle
export const AddOfferApi = async ({
  offerSectionKeyID = null,
  offerTitle,
  cta,
  offerAmount,
  offerSectionImage1 = null,
  offerSectionImage2 = null,
  offerSectionImage3 = null,
}) => {
  const formData = new FormData();
  if (offerSectionKeyID) formData.append("offerSectionKeyID", offerSectionKeyID);
  formData.append("offerTitle",  offerTitle  ?? "");
  formData.append("cta",        cta         ?? "");
  formData.append("offerAmount", offerAmount ?? "");
  if (offerSectionImage1) formData.append("offerSectionImage1", offerSectionImage1);
  if (offerSectionImage2) formData.append("offerSectionImage2", offerSectionImage2);
  if (offerSectionImage3) formData.append("offerSectionImage3", offerSectionImage3);
  return await PostFormApi("api/offer/add-offer", formData);
};

// POST /api/offer/offer-list
export const OfferListApi = async ({
  pageNo = 0, pageSize = 10, searchKeyword = "",
  fromDate = null, toDate = null,
} = {}) => {
  return await PostApi("api/offer/offer-list", {
    pageNo, pageSize, searchKeyword, fromDate, toDate,
  });
};

// GET /api/offer/offer-modal?offerSectionKeyID=xxx
export const GetOfferModalApi = async (offerSectionKeyID) => {
  return await GetApi("api/offer/offer-modal", { offerSectionKeyID });
};

// GET /api/offer/change-status?offerSectionKeyID=xxx
export const ChangeOfferStatusApi = async (offerSectionKeyID) => {
  return await GetApi("api/offer/change-status", { offerSectionKeyID });
};