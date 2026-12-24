import { GetApi, PostApi } from "../ApiMethod/index";

// ── ADMIN (auth required — verifyToken on backend) ──

// POST /api/auth/users/users-list
export const UsersListApi = async ({
  pageNo = 0,
  pageSize = 10,
  searchKeyword = "",
  country = "",
  city = "",
  fromDate = null,
  toDate = null,
} = {}) => {
  return await PostApi("api/auth/users/users-list", {
    pageNo,
    pageSize,
    searchKeyword,
    country,
    city,
    fromDate,
    toDate,
  });
};

// GET /api/auth/users/get-user-lookuplist
export const GetUserLookuplistApi = async () => {
  return await GetApi("api/auth/users/get-user-lookuplist");
};
