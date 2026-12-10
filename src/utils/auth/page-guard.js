import "server-only";

import { redirect } from "next/navigation";

import { getServerSession } from "@/lib/auth/session";
import { ROLES } from "@/constants/roles";

import { getSafeReturnUrl, buildAuthUrl } from "@/utils/auth/return-url";

export async function requirePageAuth({
  returnTo = null,
  authPath = "/login",
} = {}) {
  const session = await getServerSession();

  if (!session) {
    redirect(buildAuthUrl(authPath, returnTo));
  }

  return session;
}

export async function requirePageRole(...allowedRoles) {
  const session = await requirePageAuth();

  if (!allowedRoles.includes(session.user.role)) {
    if (session.user.role === ROLES.ADMIN) {
      redirect("/admin");
    }

    redirect("/");
  }

  return session;
}

export async function requireGuest(returnTo = null) {
  const session = await getServerSession();

  if (!session) {
    return;
  }

  if (session.user.role === ROLES.ADMIN) {
    redirect("/admin");
  }

  redirect(getSafeReturnUrl(returnTo) || "/");
}

export async function requireCheckoutCustomer() {
  const session = await requirePageAuth({
    returnTo: "/checkout",
    authPath: "/register",
  });

  if (session.user.role !== ROLES.CUSTOMER) {
    redirect("/admin");
  }

  return session;
}
