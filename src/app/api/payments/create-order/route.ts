import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getRazorpayClient } from "@/lib/razorpay";

const schema = z.object({ invoiceId: z.string().min(1) });

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid invoiceId" }, { status: 400 });
  }

  const invoice = await prisma.invoice.findUnique({
    where: { id: parsed.data.invoiceId },
  });

  if (!invoice || invoice.clientId !== session.user.id || invoice.status !== "PENDING") {
    return NextResponse.json({ error: "Invoice not found or already paid" }, { status: 404 });
  }

  const razorpay = getRazorpayClient();
  const order = await razorpay.orders.create({
    amount: invoice.amount * 100, // paise
    currency: "INR",
    receipt: invoice.id,
  });

  await prisma.invoice.update({
    where: { id: invoice.id },
    data: { razorpayOrderId: order.id },
  });

  return NextResponse.json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
  });
}
