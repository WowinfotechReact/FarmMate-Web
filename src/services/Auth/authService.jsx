import { PostApi } from "../ApiMethod/index";

// POST /api/auth/login
export const LoginApi = async ({ email, password }) => {
  return await PostApi("api/auth/login", { email, password });
};