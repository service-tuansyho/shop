export type OrderItemSnapshot = {
  productId: string;
  name: string;
  size: string;
  quantity: number;
  unitPriceCents: number;
};

type OrderDatabaseConfig = {
  url: string;
  serviceRoleKey: string;
};

export class OrderDatabaseConfigurationError extends Error {}
export class OrderDatabaseError extends Error {}

function getOrderDatabaseConfig(): OrderDatabaseConfig {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new OrderDatabaseConfigurationError(
      "Order storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  return { url: url.replace(/\/$/, ""), serviceRoleKey };
}

async function requestOrders(
  path: string,
  init: RequestInit,
): Promise<Response> {
  const config = getOrderDatabaseConfig();
  let response: Response;
  try {
    response = await fetch(`${config.url}/rest/v1/orders${path}`, {
      ...init,
      headers: {
        apikey: config.serviceRoleKey,
        Authorization: `Bearer ${config.serviceRoleKey}`,
        "Content-Type": "application/json",
        ...init.headers,
      },
      cache: "no-store",
    });
  } catch (error) {
    console.error("Could not reach Supabase order storage.", error);
    throw new OrderDatabaseError("Order storage is unavailable.");
  }

  if (!response.ok) {
    console.error(
      `Supabase order request failed (${response.status}): ${(await response.text()).slice(0, 500)}`,
    );
    throw new OrderDatabaseError(
      `Order storage request failed (${response.status}).`,
    );
  }
  return response;
}

export async function savePendingOrder(order: {
  paypalOrderId: string;
  items: OrderItemSnapshot[];
  totalCents: number;
}): Promise<void> {
  await requestOrders("?on_conflict=paypal_order_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      paypal_order_id: order.paypalOrderId,
      items: order.items,
      total_cents: order.totalCents,
      currency: "USD",
      payment_status: "pending",
    }),
  });
}

export async function completeOrder(order: {
  paypalOrderId: string;
  paypalCaptureId: string | null;
  customerName: string | null;
  customerEmail: string | null;
  shippingAddress: Record<string, string> | null;
}): Promise<void> {
  const response = await requestOrders(
    `?paypal_order_id=eq.${encodeURIComponent(order.paypalOrderId)}&payment_status=eq.pending`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        paypal_capture_id: order.paypalCaptureId,
        customer_name: order.customerName,
        customer_email: order.customerEmail,
        shipping_address: order.shippingAddress,
        payment_status: "completed",
        updated_at: new Date().toISOString(),
      }),
    },
  );
  const updated: unknown = await response.json();
  if (!Array.isArray(updated) || updated.length !== 1) {
    throw new Error("The confirmed PayPal order was not found in order storage.");
  }
}
