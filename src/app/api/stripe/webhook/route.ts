import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const headersList = await headers();
  const signature = headersList.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    const stripeClient = getStripe();
    event = stripeClient.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // Handle the event
  switch (event.type) {
    case "payment_intent.succeeded": {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      const userId = paymentIntent.metadata.userId;
      const amount = paymentIntent.amount / 100; // Convert from cents

      if (userId) {
        // Create transaction record
        await db.transaction.create({
          data: {
            userId,
            amount,
            type: "DEPOSIT",
            status: "COMPLETED",
            stripePaymentId: paymentIntent.id,
            description: `Einzahlung: ${amount}€`,
          },
        });

        // Update user balance
        await db.user.update({
          where: { id: userId },
          data: {
            balance: {
              increment: amount,
            },
          },
        });

        console.log(`Deposit successful: ${amount}€ for user ${userId}`);
      }
      break;
    }

    case "payment_intent.payment_failed": {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      const userId = paymentIntent.metadata.userId;

      if (userId) {
        await db.transaction.create({
          data: {
            userId,
            amount: paymentIntent.amount / 100,
            type: "DEPOSIT",
            status: "FAILED",
            stripePaymentId: paymentIntent.id,
            description: "Einzahlung fehlgeschlagen",
          },
        });
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
