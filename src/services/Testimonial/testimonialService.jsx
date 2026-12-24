import { GetApi, PostApi } from "../ApiMethod/index";
import { publicPost } from "../publicApi";

// ── PUBLIC ──
// POST /api/testimonial/testimonial-weblist  (public — no auth)
export const TestimonialWebListApi = async ({ pageNo = 0, pageSize = 100, searchKeyword = "", fromDate = null, toDate = null } = {}) => {
  return await publicPost("api/testimonial/testimonial-weblist", { pageNo, pageSize, searchKeyword, fromDate, toDate });
};

// ── ADMIN (auth) ──
// POST /api/testimonial/testimonial-list
export const TestimonialListApi = async ({ pageNo = 0, pageSize = 1000, searchKeyword = "", fromDate = null, toDate = null } = {}) => {
  return await PostApi("api/testimonial/testimonial-list", { pageNo, pageSize, searchKeyword, fromDate, toDate });
};

// POST /api/testimonial/add-testimonial
export const AddTestimonialApi = async ({ testimonialKeyID = null, testimonial, rating, customerName, designation }) => {
  return await PostApi("api/testimonial/add-testimonial", {
    testimonialKeyID, testimonial, rating, customerName, designation,
  });
};

// GET /api/testimonial/testimonial-model?testimonialKeyID=xxx
export const GetTestimonialModelApi = async (testimonialKeyID) => {
  return await GetApi("api/testimonial/testimonial-model", { testimonialKeyID });
};

// GET /api/testimonial/change-status?testimonialKeyID=xxx
export const ChangeTestimonialStatusApi = async (testimonialKeyID) => {
  return await GetApi("api/testimonial/change-status", { testimonialKeyID });
};