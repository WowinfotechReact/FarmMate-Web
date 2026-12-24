import { PostApi } from "../ApiMethod/index";
import { publicPost } from "../publicApi";

// ── PUBLIC ──
// POST /api/consultation/add-consultation  (public — no auth)
export const AddConsultationApi = async ({ firstName, lastName, email, mobileNumber, cropID, consultationTopicID, description }) => {
  return await publicPost("api/consultation/add-consultation", {
    firstName, lastName, email, mobileNumber, cropID, consultationTopicID, description,
  });
};

// ── ADMIN (auth) ──
// POST /api/consultation/consultation-list
export const ConsultationListApi = async ({ pageNo = 0, pageSize = 1000, searchKeyword = "", fromDate = null, toDate = null } = {}) => {
  return await PostApi("api/consultation/consultation-list", {
    pageNo, pageSize, searchKeyword, fromDate, toDate,
  });
};