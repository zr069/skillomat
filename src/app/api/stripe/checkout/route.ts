import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createPaymentIntent } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
    }

    const { amount } = await req.json();

    if (!amount || amount < 5) {
      return NextResponse.json(
        { error: "Minimalbetrag ist 5€" },
        { status: 400 }
      );
    }

    if (amount > 1000) {
      return NextResponse.json(
        { error: "Maximalbetrag ist 1000€" },
        { status: 400 }
      );
    }

    const paymentIntent = await createPaymentIntent(amount, session.user.id);

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Zahlung konnte nicht initialisiert werden" },
      { status: 500 }
    );
  }
}
