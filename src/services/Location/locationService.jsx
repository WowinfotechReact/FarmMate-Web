import { GetApi, PostApi } from "../ApiMethod/index";

// ── WEBSITE (checkout address cascade — District -> Town/City -> Pincode) ──

// GET /api/location/districts
export const GetDistrictsApi = async () => {
  return await GetApi("api/location/districts");
};

// GET /api/location/places?district=xxx
export const GetPlacesByDistrictApi = async (district) => {
  return await GetApi("api/location/places", { district });
};

// GET /api/location/pincode?district=xxx&place=xxx
export const GetPincodeApi = async ({ district, place }) => {
  return await GetApi("api/location/pincode", { district, place });
};

// POST /api/location/validate
export const ValidateLocationApi = async ({ district, place, pincode }) => {
  return await PostApi("api/location/validate", { district, place, pincode });
};
