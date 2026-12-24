import { GetApi, PostApi } from "../ApiMethod/index";
import { publicGet } from "../publicApi";

// ── PUBLIC ──
// GET /api/consultation-topic/consultation-topic-lookup  (used in public FreeConsultation form)
export const ConsultationTopicLookupApi = async () => {
  return await publicGet("api/consultation-topic/consultation-topic-lookup");
};

// ── ADMIN (auth) ──
// POST /api/consultation-topic/add-consultation-topic
export const AddConsultationTopicApi = async ({ consultationTopicKeyID = null, consultationTopic }) => {
  return await PostApi("api/consultation-topic/add-consultation-topic", {
    consultationTopicKeyID, consultationTopic,
  });
};

// POST /api/consultation-topic/consultation-topic-list
export const ConsultationTopicListApi = async ({ pageNo = 0, pageSize = 1000, searchKeyword = "", fromDate = null, toDate = null } = {}) => {
  return await PostApi("api/consultation-topic/consultation-topic-list", {
    pageNo, pageSize, searchKeyword, fromDate, toDate,
  });
};

// GET /api/consultation-topic/consultation-topic-model?consultationTopicKeyID=xxx
export const GetConsultationTopicModelApi = async (consultationTopicKeyID) => {
  return await GetApi("api/consultation-topic/consultation-topic-model", { consultationTopicKeyID });
};

// GET /api/consultation-topic/change-status?consultationTopicKeyID=xxx
export const ChangeConsultationTopicStatusApi = async (consultationTopicKeyID) => {
  return await GetApi("api/consultation-topic/change-status", { consultationTopicKeyID });
};