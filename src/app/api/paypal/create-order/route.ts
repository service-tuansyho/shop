import { getProduct, getProductStock, type Product } from "@/lib/products";
import {
  getPayPalAccessToken,
  getPayPalSettings,
  PayPalConfigurationError,
} from "@/lib/paypal";
import {
  OrderDatabaseError,
  OrderDatabaseConfigurationError,
  savePendingOrder,
  type OrderItemSnapshot,
} from "@/lib/orders";

type CheckoutItem = {
  product: Product;
  size: string;
  quantity: number;
};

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
    !Array.isArray(body.items) ||
    body.items.length === 0
  ) {
    return Response.json(
      { error: "Your bag is empty or invalid." },
      { status: 400 },
    );
  }

  if (body.items.length > 50) {
    return Response.json(
      { error: "Too many items in one checkout." },
      { status: 400 },
    );
  }

  const quantitiesByProduct = new Map<string, number>();
  const checkoutItems: CheckoutItem[] = [];
  for (const item of body.items) {
    if (
      !isRecord(item) ||
      typeof item.productId !== "string" ||
      typeof item.size !== "string" ||
      typeof item.quantity !== "number" ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 99
    ) {
      return Response.json(
        { error: "One or more items have invalid options." },
        { status: 400 },
      );
    }

    const product = getProduct(item.productId);
    if (!product || !product.sizes.includes(item.size)) {
      return Response.json(
        { error: "One or more products or sizes are unavailable." },
        { status: 400 },
      );
    }

    const requestedQuantity =
      (quantitiesByProduct.get(product.id) ?? 0) + item.quantity;
    if (requestedQuantity > getProductStock(product.id)) {
      return Response.json(
        { error: `${product.name} does not have enough stock available.` },
        { status: 409 },
      );
    }
    quantitiesByProduct.set(product.id, requestedQuantity);
    checkoutItems.push({
      product,
      size: item.size,
      quantity: item.quantity,
    });
  }

  try {
    const settings = getPayPalSettings();
    const accessToken = await getPayPalAccessToken(settings);
    const items = checkoutItems.map(({ product, size, quantity }) => ({
      name: `${product.name} - Size ${size}`,
      sku: product.id,
      quantity: String(quantity),
      category: "PHYSICAL_GOODS",
      unit_amount: {
        currency_code: "USD",
        value: (Math.round(product.price * 100) / 100).toFixed(2),
      },
    }));
    const total = checkoutItems.reduce(
      (sum, { product, quantity }) =>
        sum + Math.round(product.price * 100) * quantity,
      0,
    );
    const amount = (total / 100).toFixed(2);
    const itemSnapshots: OrderItemSnapshot[] = checkoutItems.map(
      ({ product, size, quantity }) => ({
        productId: product.id,
        name: product.name,
        size,
        quantity,
        unitPriceCents: Math.round(product.price * 100),
      }),
    );

    const response = await fetch(`${settings.baseUrl}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            amount: {
              currency_code: "USD",
              value: amount,
              breakdown: {
                item_total: { currency_code: "USD", value: amount },
              },
            },
            items,
          },
        ],
        application_context: {
          shipping_preference: "GET_FROM_FILE",
          user_action: "PAY_NOW",
        },
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("PayPal order creation failed", response.status);
      return Response.json(
        { error: "PayPal could not start your checkout. Please try again." },
        { status: 502 },
      );
    }

    const result: unknown = await response.json();
    if (!isRecord(result) || typeof result.id !== "string") {
      console.error("PayPal returned an invalid order response");
      return Response.json(
        { error: "PayPal returned an invalid checkout response." },
        { status: 502 },
      );
    }

    await savePendingOrder({
      paypalOrderId: result.id,
      items: itemSnapshots,
      totalCents: total,
    });

    return Response.json({ orderId: result.id });
  } catch (error) {
    if (error instanceof PayPalConfigurationError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    if (error instanceof OrderDatabaseConfigurationError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    if (error instanceof OrderDatabaseError) {
      return Response.json(
        { error: "Could not save your order. Please try checkout again." },
        { status: 503 },
      );
    }

    console.error("PayPal order creation failed", error);
    return Response.json(
      { error: "PayPal could not start your checkout. Please try again." },
      { status: 502 },
    );
  }
}
