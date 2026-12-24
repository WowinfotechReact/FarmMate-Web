import { GetApi, PostApi, PostFormApi } from "../ApiMethod/index";

// POST /api/blog/blog-list  (admin — requires auth)
export const BlogListApi = async ({ pageNo = 0, pageSize = 1000, searchKeyword = "", fromDate = null, toDate = null } = {}) => {
  return await PostApi("api/blog/blog-list", { pageNo, pageSize, searchKeyword, fromDate, toDate });
};

// POST /api/blog/blog-weblist  (public — no auth)
export const BlogWebListApi = async ({ pageNo = 0, pageSize = 10, searchKeyword = "", fromDate = null, toDate = null } = {}) => {
  return await PostApi("api/blog/blog-weblist", { pageNo, pageSize, searchKeyword, fromDate, toDate });
};

// POST /api/blog/add-blog  — multipart/form-data (blogKeyID=null for add, UUID for edit)
export const AddBlogApi = async ({ blogKeyID = null, blogTitle, blogDescription, blogImage = null }) => {
  const formData = new FormData();
  if (blogKeyID) formData.append("blogKeyID", blogKeyID);
  formData.append("blogTitle", blogTitle ?? "");
  formData.append("blogDescription", blogDescription ?? "");
  if (blogImage) formData.append("blogImage", blogImage);
  return await PostFormApi("api/blog/add-blog", formData);
};

// GET /api/blog/blog-model?blogKeyID=xxx
export const GetBlogModelApi = async (blogKeyID) => {
  return await GetApi("api/blog/blog-model", { blogKeyID });
};

// GET /api/blog/change-status?blogKeyID=xxx
export const ChangeBlogStatusApi = async (blogKeyID) => {
  return await GetApi("api/blog/change-status", { blogKeyID });
};