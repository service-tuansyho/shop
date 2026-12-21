import SeoMeta from "@/partials/SeoMeta";
import CheckoutClient from "./CheckoutClient";

export default function CheckoutPage() {
  return (
    <>
      <SeoMeta
        title="Checkout"
        description="Review your bag and complete your order securely with PayPal."
      />
      <CheckoutClient paypalClientId={process.env.PAYPAL_CLIENT_ID ?? ""} />
    </>
  );
}
