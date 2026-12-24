// src/services/Cart/cartService.jsx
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

const dispatchCartUpdate = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("cart:updated"));
  }
};

export const AddToCartApi = async ({ productKeyID, productSizeKeyID, quantity }) => {
  const result = await authPost("api/cart/addToCart", {
    userKeyID: getUserKeyID(),
    productKeyID,
    productSizeKeyID,
    quantity,
  });
  if (result.data && (result.data.statusCode === 200 || result.data.statusCode === 201)) {
    dispatchCartUpdate();
  }
  return result;
};

export const UpdateCartApi = async ({ cartKeyID, quantity }) => {
  const result = await authPost("api/cart/updateCart", { cartKeyID, quantity });
  if (result.data && (result.data.statusCode === 200 || result.data.statusCode === 201)) {
    dispatchCartUpdate();
  }
  return result;
};

export const GetCartDetailsApi = async () => {
  return await authPost("api/cart/getCartDetails", { userKeyID: getUserKeyID() });
};