import axiosInstance from "../../baseurl/baseurl";

// ── GET ──
export const GetApi = async (endpoint, params = {}) => {
  try {
    const response = await axiosInstance.get(endpoint, { params });
    return { data: response.data, status: response.status, error: null };
  } catch (error) {
    return {
      data: null,
      status: error.response?.status || 500,
      error: error.response?.data?.message || error.response?.data?.errorMessage || error.message || "Something went wrong",
    };
  }
};

// ── POST (JSON) ──
export const PostApi = async (endpoint, body = {}) => {
  try {
    const response = await axiosInstance.post(endpoint, body);
    return { data: response.data, status: response.status, error: null };
  } catch (error) {
    return {
      data: null,
      status: error.response?.status || 500,
      error: error.response?.data?.message || error.response?.data?.errorMessage || error.message || "Something went wrong",
    };
  }
};

// ── POST (FormData — for file uploads) ──
export const PostFormApi = async (endpoint, formData) => {
  try {
    const response = await axiosInstance.post(endpoint, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return { data: response.data, status: response.status, error: null };
  } catch (error) {
    return {
      data: null,
      status: error.response?.status || 500,
      error: error.response?.data?.message || error.response?.data?.errorMessage || error.message || "Something went wrong",
    };
  }
};

// ── PUT ──
export const PutApi = async (endpoint, body = {}) => {
  try {
    const response = await axiosInstance.put(endpoint, body);
    return { data: response.data, status: response.status, error: null };
  } catch (error) {
    return {
      data: null,
      status: error.response?.status || 500,
      error: error.response?.data?.message || error.response?.data?.errorMessage || error.message || "Something went wrong",
    };
  }
};

// ── DELETE ──
export const DeleteApi = async (endpoint) => {
  try {
    const response = await axiosInstance.delete(endpoint);
    return { data: response.data, status: response.status, error: null };
  } catch (error) {
    return {
      data: null,
      status: error.response?.status || 500,
      error: error.response?.data?.message || error.response?.data?.errorMessage || error.message || "Something went wrong",
    };
  }
};