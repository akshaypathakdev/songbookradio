import Admin from "../models/admin.model.js";

export const findAdminByEmail = async (email) => {
  return Admin.findOne({
    email,
  }).select("+passwordHash");
};
