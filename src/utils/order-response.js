export function formatOrderResponse(order) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,

    subtotal: order.subtotal,
    discountAmount: order.discountAmount,
    shippingAmount: order.shippingAmount,
    totalAmount: order.totalAmount,
    currency: order.currency,

    deliveryAddress: order.deliveryAddress,
    customerNote: order.customerNote,

    courierName: order.courierName ?? null,
    trackingNumber: order.trackingNumber ?? null,

    items: order.items?.map((item) => ({
      id: item.id,
      variantId: item.variantId,
      productName: item.productName,
      variantName: item.variantName,
      sku: item.sku,
      image: item.image,
      color: item.color,
      size: item.size,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      discountPerUnit: item.discountPerUnit,
      totalPrice: item.totalPrice,
    })),

    payments: (order.verifiedPayments ?? []).map((payment) => ({
      id: payment.id,
      method: payment.method,
      status: payment.status,
      amount: payment.amount,
      currency: payment.currency,
    })),

    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}
