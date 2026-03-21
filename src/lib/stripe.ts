import Stripe from "stripe";

let stripeInstance: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeInstance) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error("STRIPE_SECRET_KEY is not set");
    }
    stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-02-24.acacia",
      typescript: true,
    });
  }
  return stripeInstance;
}

export const stripe = {
  get client() {
    return getStripe();
  },
};

export async function createPaymentIntent(amount: number, userId: string) {
  const stripeClient = getStripe();
  const amountInCents = Math.round(amount * 100);

  const paymentIntent = await stripeClient.paymentIntents.create({
    amount: amountInCents,
    currency: "eur",
    metadata: {
      userId,
      type: "deposit",
    },
  });

  return paymentIntent;
}

export async function createPayout(amount: number, stripeAccountId: string) {
  const stripeClient = getStripe();
  const amountInCents = Math.round(amount * 100);

  const payout = await stripeClient.payouts.create(
    {
      amount: amountInCents,
      currency: "eur",
    },
    {
      stripeAccount: stripeAccountId,
    }
  );

  return payout;
}
