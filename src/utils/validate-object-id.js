import { ApiError } from "./api/api-error";

export const validateObjectId = (id, field = "ID") => {
  if (typeof id !== "string" || !/^[a-fA-F0-9]{24}$/.test(id)) {
    throw new ApiError(`Invalid ${field}`, 400);
  }

  return id;
};
