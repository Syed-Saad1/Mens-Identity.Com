import "server-only";
import { NextResponse } from "next/server";
import { HTTP_STATUS } from "@/constants/http-status";

export class ApiResponse {
  static success({
    message = "Request successful",
    data = null,
    status = HTTP_STATUS.OK,
  } = {}) {
    return NextResponse.json(
      {
        success: true,
        message,
        data,
      },
      { status },
    );
  }

  static error({
    message = "Something went wrong",
    code = "INTERNAL_SERVER_ERROR",
    errors = null,
    status = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  } = {}) {
    return NextResponse.json(
      {
        success: false,
        message,
        code,
        errors,
      },
      { status },
    );
  }
}
