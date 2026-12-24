import { GetApi } from "../ApiMethod/index";

// ── ADMIN (auth required — verifyToken on backend) ──

// GET /api/dashboard/dashboard-count
export const DashboardCountApi = async () => {
  return await GetApi("api/dashboard/dashboard-count");
};
