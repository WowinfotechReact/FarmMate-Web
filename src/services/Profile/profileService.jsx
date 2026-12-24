// src/services/Profile/profileService.jsx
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
    return {
      data: null,
      error: err.response?.data?.errorMessage || err.response?.data?.message || err.message,
    };
  }
};

const authGet = async (endpoint, params = {}) => {
  const token = getUserToken();
  try {
    const res = await axios.get(`${BASE_URL}${endpoint}`, {
      params,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    return { data: res.data, error: null };
  } catch (err) {
    return {
      data: null,
      error: err.response?.data?.errorMessage || err.response?.data?.message || err.message,
    };
  }
};

// GET /api/auth/users/get-profile?userKeyID=xxx  (noauth per collection)
export const GetProfileApi = async (userKeyID) => {
  return await authGet("api/auth/users/get-profile", {
    userKeyID: userKeyID ?? getUserKeyID(),
  });
};

// POST /api/auth/users/update-profile  (noauth per collection)
export const UpdateProfileApi = async ({
  userKeyID,
  firstName,
  lastName,
  businessName,
  country,
  streetAddress,
  city,
  postCode,
  email,
}) => {
  return await authPost("api/auth/users/update-profile", {
    userKeyID: userKeyID ?? getUserKeyID(),
    firstName,
    lastName,
    businessName,
    country,
    streetAddress,
    city,
    postCode,
    email,
  });
};