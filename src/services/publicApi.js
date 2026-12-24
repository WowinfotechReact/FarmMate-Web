// Shared plain axios helper for all public (no-auth) API calls
// Use this instead of PostApi/GetApi for any endpoint accessible without admin token

import axios from "axios";
import { BASE_URL } from "@/baseurl/baseurl";

export const publicGet = async (endpoint, params = {}) => {
  try {
    const res = await axios.get(`${BASE_URL}${endpoint}`, { params });
    return { data: res.data, error: null };
  } catch (err) {
    return { data: null, error: err.response?.data?.message || err.message };
  }
};

export const publicPost = async (endpoint, body = {}) => {
  try {
    const res = await axios.post(`${BASE_URL}${endpoint}`, body, {
      headers: { "Content-Type": "application/json" },
    });
    return { data: res.data, error: null };
  } catch (err) {
    return { data: null, error: err.response?.data?.message || err.message };
  }
};