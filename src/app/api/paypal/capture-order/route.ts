import {
  getPayPalAccessToken,
  getPayPalSettings,
  PayPalConfigurationError,
} from "@/lib/paypal";
import {
  completeOrder,
  OrderDatabaseError,
  OrderDatabaseConfigurationError,
} from "@/lib/orders";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

function stringValue(value: unknown): string | null {
  return typeof value === "string" && value ? value : null;
}

function getCustomerName(payer: unknown, shipping: unknown): string | null {
  const payerRecord = isRecord(payer) ? payer : null;
  const payerName = payerRecord && isRecord(payerRecord.name) ? payerRecord.name : null;
  const payerFullName =
    payerName &&
    [payerName.given_name, payerName.surname]
      .filter((part): part is string => typeof part === "string" && !!part)
      .join(" ");
  if (payerFullName) return payerFullName;

  const shippingRecord = isRecord(shipping) ? shipping : null;
  const shippingName =
    shippingRecord && isRecord(shippingRecord.name)
      ? shippingRecord.name
      : null;
  return shippingName ? stringValue(shippingName.full_name) : null;
}

function getShippingAddress(shipping: unknown): Record<string, string> | null {
  if (!isRecord(shipping) || !isRecord(shipping.address)) return null;
  const address: Record<string, string> = {};
  const recipientName =
    isRecord(shipping.name) ? stringValue(shipping.name.full_name) : null;
  if (recipientName) address.recipient = recipientName;
  for (const key of [
    "address_line_1",
    "address_line_2",
    "admin_area_2",
    "admin_area_1",
    "postal_code",
    "country_code",
  ]) {
    const value = shipping.address[key];
    if (typeof value === "string" && value) address[key] = value;
  }
  return Object.keys(address).length > 0 ? address : null;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid checkout request." },
      { status: 400 },
    );
  }

  if (
    !isRecord(body) ||
    typeof body.orderId !== "string" ||
    !/^[A-Z0-9]+$/.test(body.orderId)
  ) {
    return Response.json(
      { error: "Invalid PayPal order ID." },
      { status: 400 },
    );
  }

  try {
    const settings = getPayPalSettings();
    const accessToken = await getPayPalAccessToken(settings);
    const response = await fetch(
      `${settings.baseUrl}/v2/checkout/orders/${encodeURIComponent(body.orderId)}/capture`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: "{}",
        cache: "no-store",
      },
    );

    if (!response.ok) {
      console.error("PayPal order capture failed", response.status);
      return Response.json(
        { error: "PayPal could not complete your payment. Please try again." },
        { status: 502 },
      );
    }

    const result: unknown = await response.json();
    if (
      !isRecord(result) ||
      result.id !== body.orderId ||
      result.status !== "COMPLETED"
    ) {
      console.error("PayPal returned an incomplete capture response");
      return Response.json(
        { error: "PayPal has not confirmed this payment." },
        { status: 502 },
      );
    }

    const purchaseUnit =
      Array.isArray(result.purchase_units) &&
      isRecord(result.purchase_units[0])
        ? result.purchase_units[0]
        : null;
    const payments =
      purchaseUnit && isRecord(purchaseUnit.payments)
        ? purchaseUnit.payments
        : null;
    const capture =
      payments &&
      Array.isArray(payments.captures) &&
      isRecord(payments.captures[0])
        ? payments.captures[0]
        : null;
    const shipping = purchaseUnit?.shipping;

    try {
      await completeOrder({
        paypalOrderId: body.orderId,
        paypalCaptureId: capture ? stringValue(capture.id) : null,
        customerName: getCustomerName(result.payer, shipping),
        customerEmail: isRecord(result.payer)
          ? stringValue(result.payer.email_address)
          : null,
        shippingAddress: getShippingAddress(shipping),
      });
    } catch (error) {
      console.error("PayPal payment completed, but saving the order failed.", error);
      return Response.json(
        {
          error:
            "PayPal confirmed your payment, but we could not save the order. Contact the store with PayPal order ID " +
            `${body.orderId}.`,
          orderId: body.orderId,
        },
        { status: 503 },
      );
    }

    return Response.json({
      orderId: body.orderId,
      status: result.status,
    });
  } catch (error) {
    if (error instanceof PayPalConfigurationError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    if (error instanceof OrderDatabaseConfigurationError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    if (error instanceof OrderDatabaseError) {
      return Response.json(
        {
          error:
            "PayPal confirmed your payment, but order storage is unavailable. Contact the store with your PayPal order ID.",
        },
        { status: 503 },
      );
    }

    console.error("PayPal order capture failed", error);
    return Response.json(
      { error: "PayPal could not complete your payment. Please try again." },
      { status: 502 },
    );
  }
}
