import axios from "axios";
import { PostApi } from "../ApiMethod/index";

import { getUserToken } from "@/helper/userSession";
import { BASE_URL } from "@/baseurl/baseurl";

const authPost = async (endpoint, body = {}) => {
  debugger;
  const token = getUserToken();
  // console.log("Cart authPost token:", token ? token.slice(0, 30) + "..." : "NULL - not logged in");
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
      error:
        err.response?.data?.errorMessage ||
        err.response?.data?.message ||
        err.message,
    };
  }
};

// POST /api/order/place-order  (auth required)
// cartItems: [{ productKeyID, productSizeKeyID, productName, productSize, productUnit,
//               price, discountPercentage, finalUnitPrice, quantity, subTotal }]
export const PlaceOrderApi = async ({
  userKeyID,
  firstName,
  lastName,
  businessName,
  phoneNo,
  email,
  orderAddress,
  gst = 0,
  shippingCharges = 0,
  couponAmount = 0,
  cartItems = [],
  razorpayOrderID,
  razorpayPaymentID,
  razorpaySignature,
}) => {
  return await authPost("api/order/place-order", {
    userKeyID,
    firstName,
    lastName,
    businessName,
    phoneNo,
    email,
    orderAddress,
    gst,
    shippingCharges,
    couponAmount,
    cartItems,
    razorpayOrderID,
    razorpayPaymentID,
    razorpaySignature,
  });
};

// POST /api/order/order-list  (auth required)
export const OrderListApi = async ({
  pageNo = 0,
  pageSize = 1000,
  searchKeyword = "",
  userKeyID = "",
  fromDate = null,
  toDate = null,
} = {}) => {
  return await PostApi("api/order/order-list", {
    pageNo,
    pageSize,
    searchKeyword,
    userKeyID,
    fromDate,
    toDate,
  });
};

// POST /api/order/order-weblist  (user bearer auth — for public profile/order history)
export const OrderWebListApi = async ({
  pageNo = 0,
  pageSize = 10,
  searchKeyword = "",
  userKeyID = "",
  fromDate = null,
  toDate = null,
} = {}) => {
  return await authPost("api/order/order-weblist", {
    pageNo,
    pageSize,
    searchKeyword,
    userKeyID,
    fromDate,
    toDate,
  });
};

export const CreateRazorpayOrderApi = async ({ amount }) => {
  return await authPost("api/order/create-razorpay-order", {
    amount,
  });
};
