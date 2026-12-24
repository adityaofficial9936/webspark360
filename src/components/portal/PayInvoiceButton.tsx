"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { trackBeginCheckout, trackPurchase } from "@/lib/analytics";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export function PayInvoiceButton({ invoiceId, amount }: { invoiceId: string; amount: number }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handlePay() {
    setLoading(true);
    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Unable to initiate payment");
        setLoading(false);
        return;
      }

      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Failed to load Razorpay"));
          document.body.appendChild(script);
        });
      }

      const rzp = new window.Razorpay!({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "WebSpark360",
        description: `Invoice Payment (₹${amount.toLocaleString("en-IN")})`,
        order_id: data.orderId,
        modal:{ondismiss:()=>setLoading(false)},handler: async (response: Record<string, string>) => {
          try{const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ invoiceId, ...response }),
          });
          if (verifyRes.ok) {
            trackPurchase({
              transactionId: response.razorpay_payment_id || data.orderId,
              value: amount,
            });
            router.refresh();
          } else {
            throw Error()
          }}catch{alert("Payment unconfirmed. Contact support with your payment ID before retrying. "+response.razorpay_payment_id)}finally{setLoading(false)}
        },
      });
      trackBeginCheckout({ invoiceId, value: amount });
      rzp.open();
    } catch { alert("Checkout unavailable. Try again later.")
      setLoading(false);
    }
  }

  return (
    <Button onClick={handlePay} disabled={loading} >
      {loading ? "Processing..." : "Test payment"}
    </Button>
  );
}
