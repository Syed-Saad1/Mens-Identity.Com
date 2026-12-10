import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";

import { authConfig } from "@/config/auth.config";
import { validateSession } from "@/services/session.service";

export const getServerSession = cache(async () => {
  const cookieStore = await cookies();

  const token = cookieStore.get(authConfig.cookieName)?.value;

  if (!token) {
    return null;
  }

  try {
    return await validateSession(token);
  } catch (error) {
    if (error.status === 401) {
      return null;
    }

    throw error;
  }
});
