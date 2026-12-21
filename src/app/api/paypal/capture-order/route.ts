import {
  getPayPalAccessToken,
  getPayPalSettings,
  PayPalConfigurationError,
} from "@/lib/paypal";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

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
    if (!isRecord(result) || result.status !== "COMPLETED") {
      console.error("PayPal returned an incomplete capture response");
      return Response.json(
        { error: "PayPal has not confirmed this payment." },
        { status: 502 },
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

    console.error("PayPal order capture failed", error);
    return Response.json(
      { error: "PayPal could not complete your payment. Please try again." },
      { status: 502 },
    );
  }
}
