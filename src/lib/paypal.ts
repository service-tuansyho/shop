export type PayPalSettings = {
  clientId: string;
  clientSecret: string;
  baseUrl: string;
};

export class PayPalConfigurationError extends Error {}

export function getPayPalSettings(): PayPalSettings {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  const mode = process.env.PAYPAL_MODE ?? "sandbox";

  if (!clientId || !clientSecret) {
    throw new PayPalConfigurationError(
      "PayPal is not configured. Set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET.",
    );
  }

  if (mode !== "sandbox" && mode !== "live") {
    throw new PayPalConfigurationError(
      "PAYPAL_MODE must be set to sandbox or live.",
    );
  }

  return {
    clientId,
    clientSecret,
    baseUrl:
      mode === "live"
        ? "https://api-m.paypal.com"
        : "https://api-m.sandbox.paypal.com",
  };
}

export async function getPayPalAccessToken(
  settings: PayPalSettings,
): Promise<string> {
  const response = await fetch(`${settings.baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(
        `${settings.clientId}:${settings.clientSecret}`,
      ).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`PayPal authentication failed (${response.status}).`);
  }

  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("access_token" in payload) ||
    typeof payload.access_token !== "string"
  ) {
    throw new Error("PayPal returned an invalid authentication response.");
  }

  return payload.access_token;
}
