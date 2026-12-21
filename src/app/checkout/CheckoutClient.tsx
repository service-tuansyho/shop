"use client";

import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/partials/CartProvider";

type CheckoutClientProps = {
  paypalClientId: string;
};

type PayPalPayload = Record<string, unknown>;

type PayPalButtonsOptions = {
  createOrder: () => Promise<string>;
  onApprove: (data: { orderID: string }) => Promise<void>;
  onError: (error: unknown) => void;
};

type PayPalButtonsInstance = {
  render: (container: HTMLElement) => Promise<void>;
};

declare global {
  interface Window {
    paypal?: {
      Buttons: (options: PayPalButtonsOptions) => PayPalButtonsInstance;
    };
  }
}

const isRecord = (value: unknown): value is PayPalPayload =>
  typeof value === "object" && value !== null;

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong. Try again.";

const readResponse = async (response: Response): Promise<PayPalPayload> => {
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The checkout service returned an invalid response.");
  }

  if (!isRecord(payload)) {
    throw new Error("The checkout service returned an invalid response.");
  }
  if (!response.ok) {
    throw new Error(
      typeof payload.error === "string"
        ? payload.error
        : "PayPal could not complete your request.",
    );
  }

  return payload;
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(price);

export default function CheckoutClient({
  paypalClientId,
}: CheckoutClientProps) {
  const { items, subtotal, clearBag } = useCart();
  const [sdkReady, setSdkReady] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [completedOrderId, setCompletedOrderId] = useState<string | null>(null);
  const paypalContainerRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  useEffect(() => {
    if (
      !paypalClientId ||
      !sdkReady ||
      items.length === 0 ||
      completedOrderId ||
      !paypalContainerRef.current
    ) {
      return;
    }

    const paypal = window.paypal;
    const container = paypalContainerRef.current;
    if (!paypal) {
      setPaymentError("PayPal did not load. Refresh the page and try again.");
      return;
    }

    let active = true;
    const buttons = paypal.Buttons({
      createOrder: async () => {
        setPaymentError(null);
        const response = await fetch("/api/paypal/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: itemsRef.current.map((item) => ({
              productId: item.id,
              size: item.size,
              quantity: item.quantity,
            })),
          }),
        });
        const payload = await readResponse(response);
        if (typeof payload.orderId !== "string") {
          throw new Error("PayPal did not return an order ID.");
        }
        return payload.orderId;
      },
      onApprove: async ({ orderID }) => {
        setPaymentError(null);
        const response = await fetch("/api/paypal/capture-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: orderID }),
        });
        const payload = await readResponse(response);
        if (payload.status !== "COMPLETED") {
          throw new Error("PayPal has not confirmed this payment.");
        }

        if (active) {
          clearBag();
          setCompletedOrderId(
            typeof payload.orderId === "string" ? payload.orderId : orderID,
          );
        }
      },
      onError: (error) => {
        if (active) {
          setPaymentError(getErrorMessage(error));
        }
      },
    });

    void buttons.render(container).catch((error: unknown) => {
      if (active) {
        setPaymentError(getErrorMessage(error));
      }
    });

    return () => {
      active = false;
      container.replaceChildren();
    };
  }, [paypalClientId, sdkReady, items.length, completedOrderId, clearBag]);

  if (completedOrderId) {
    return (
      <section className="container py-16 md:py-24">
        <div className="mx-auto max-w-xl rounded-2xl border border-border bg-body p-8 text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
            Payment complete
          </p>
          <h1 className="mt-3 text-3xl font-medium text-text-dark">
            Thank you for your order
          </h1>
          <p className="mt-4 text-text">
            PayPal confirmed your payment. Your order ID is{" "}
            <span className="font-semibold">{completedOrderId}</span>.
          </p>
          <Link
            className="btn btn-primary mt-7 inline-flex rounded-full"
            href="/shop"
          >
            Continue shopping
          </Link>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="container py-16 text-center md:py-24">
        <h1 className="text-3xl font-medium text-text-dark">
          Your bag is empty
        </h1>
        <p className="mt-3 text-text-light">
          Add something to your bag before checking out.
        </p>
        <Link
          className="btn btn-primary mt-7 inline-flex rounded-full"
          href="/shop"
        >
          Browse the collection
        </Link>
      </section>
    );
  }

  return (
    <>
      {paypalClientId && (
        <Script
          src={`https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(paypalClientId)}&currency=USD&intent=capture&components=buttons`}
          strategy="afterInteractive"
          onReady={() => setSdkReady(true)}
          onError={() =>
            setPaymentError(
              "PayPal could not load. Refresh the page and try again.",
            )
          }
        />
      )}
      <section className="container py-10 md:py-16">
        <Link
          className="text-sm font-semibold text-text-light hover:text-primary"
          href="/shop"
        >
          Back to shop
        </Link>
        <h1 className="mt-4 text-4xl font-medium text-text-dark">Checkout</h1>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
          <section aria-labelledby="order-items-title">
            <h2
              className="text-xl font-semibold text-text-dark"
              id="order-items-title"
            >
              Your order
            </h2>
            <ul className="mt-4 divide-y divide-border border-y border-border">
              {items.map((item) => (
                <li
                  className="flex gap-4 py-5"
                  key={`${item.id}-${item.size ?? "default"}`}
                >
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-light">
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      unoptimized
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-text-dark">
                        {item.name}
                      </h3>
                      {item.size && (
                        <p className="mt-1 text-sm text-text-light">
                          Size {item.size}
                        </p>
                      )}
                      <p className="mt-1 text-sm text-text-light">
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-text-dark">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <aside className="h-fit rounded-2xl border border-border p-6">
            <h2 className="text-xl font-semibold text-text-dark">
              Order summary
            </h2>
            <div className="mt-5 flex justify-between border-t border-border pt-5 font-semibold text-text-dark">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <p className="mt-3 text-xs leading-5 text-text-light">
              Payment is securely processed by PayPal. Product prices are
              confirmed when your order is created.
            </p>
            {!paypalClientId ? (
              <p className="mt-5 rounded-lg bg-light p-4 text-sm text-text-dark">
                PayPal checkout is not configured. Set PAYPAL_CLIENT_ID and
                PAYPAL_CLIENT_SECRET in the server environment.
              </p>
            ) : (
              <div className="mt-5">
                <div aria-live="polite" ref={paypalContainerRef} />
                {!sdkReady && !paymentError && (
                  <p className="text-sm text-text-light">Loading PayPal...</p>
                )}
              </div>
            )}
            {paymentError && (
              <p
                aria-live="assertive"
                className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                role="alert"
              >
                {paymentError}
              </p>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
