// src/services/Wishlist/wishlistService.jsx
import axios from "axios";
import { getUserToken, getUserKeyID } from "@/helper/userSession";
import { BASE_URL } from "@/baseurl/baseurl";

const authPost = async (endpoint, body = {}) => {
  const token = getUserToken();
  try {
    const res = await axios.post(`${BASE_URL}${endpoint}`, body, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    return { data: res.data, error: null };
  } catch (err) {
    return { data: null, error: err.response?.data?.errorMessage || err.response?.data?.message || err.message };
  }
};

// POST /api/wishlist/addToWishList  (bearer — adds or toggles)
export const AddToWishListApi = async ({ productKeyID }) => {
  const result = await authPost("api/wishlist/addToWishList", {
    userKeyID: getUserKeyID(),
    productKeyID,
  });
  // Fire event so HeaderOne updates count instantly
  if (result.data && (result.data.statusCode === 200 || result.data.statusCode === 201)) {
    window.dispatchEvent(new Event("wishlist:updated"));
  }
  return result;
};

// POST /api/wishlist/get-list  (bearer — fetch user's wishlist with pagination)
export const GetWishlistApi = async ({
  pageNo = 0,
  pageSize = 100,
  searchKeyword = "",
  categoryKeyID = "",
  cropKeyID = "",
  fromDate = null,
  toDate = null,
} = {}) => {
  return await authPost("api/wishlist/get-list", {
    pageNo,
    pageSize,
    userKeyID: getUserKeyID(),
    searchKeyword,
    categoryKeyID,
    cropKeyID,
    fromDate,
    toDate,
  });
};