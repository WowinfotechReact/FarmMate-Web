import { GetApi, PostApi } from "../ApiMethod/index";
import { publicPost } from "../publicApi";

// ── PUBLIC ──
// POST /api/enquiry/add-enquiry  (public — no auth)
export const AddEnquiryApi = async ({ firstName, lastName, mobileNo, email, enquiryMessage }) => {
  return await publicPost("api/enquiry/add-enquiry", {
    firstName, lastName, mobileNo, email, enquiryMessage,
  });
};

// ── ADMIN (auth) ──
// POST /api/enquiry/enquiry-list
export const EnquiryListApi = async ({ pageNo = 0, pageSize = 1000, searchKeyword = "", fromDate = null, toDate = null } = {}) => {
  return await PostApi("api/enquiry/enquiry-list", {
    pageNo, pageSize, searchKeyword, fromDate, toDate,
  });
};

// GET /api/enquiry/change-status?enquiryKeyID=xxx
export const ChangeEnquiryStatusApi = async (enquiryKeyID) => {
  return await GetApi("api/enquiry/change-status", { enquiryKeyID });
};