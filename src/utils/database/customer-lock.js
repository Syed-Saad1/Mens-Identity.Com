import "server-only";

export async function lockCustomerCheckout(userId, db) {
  await db.user.update({
    where: {
      id: userId,
    },

    data: {
      checkoutVersion: {
        increment: 1,
      },
    },

    select: {
      id: true,
    },
  });
}
