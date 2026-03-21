import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { GAMES } from "@/lib/games";

// GET: List open matches
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const gameId = searchParams.get("gameId");

    const matches = await db.match.findMany({
      where: {
        status: "WAITING",
        ...(gameId && { gameId }),
      },
      include: {
        player1: {
          select: {
            id: true,
            username: true,
          },
        },
        game: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50,
    });

    return NextResponse.json({ matches });
  } catch (error) {
    console.error("Error fetching matches:", error);
    return NextResponse.json(
      { error: "Matches konnten nicht geladen werden" },
      { status: 500 }
    );
  }
}

// POST: Create a new match
export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
    }

    const { gameId, betAmount } = await req.json();

    // Validate game exists
    const game = GAMES.find((g) => g.id === gameId);
    if (!game) {
      return NextResponse.json({ error: "Spiel nicht gefunden" }, { status: 400 });
    }

    // Validate bet amount
    if (betAmount < game.minBet || betAmount > game.maxBet) {
      return NextResponse.json(
        { error: `Einsatz muss zwischen ${game.minBet}€ und ${game.maxBet}€ liegen` },
        { status: 400 }
      );
    }

    // Check user balance
    const user = await db.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      return NextResponse.json({ error: "User nicht gefunden" }, { status: 404 });
    }

    if (Number(user.balance) < betAmount) {
      return NextResponse.json(
        { error: "Nicht genügend Guthaben" },
        { status: 400 }
      );
    }

    // Check if user is verified (required for real money games)
    if (!user.isVerified) {
      return NextResponse.json(
        { error: "KYC-Verifizierung erforderlich" },
        { status: 403 }
      );
    }

    // Create match and deduct balance in transaction
    const match = await db.$transaction(async (tx) => {
      // Deduct bet amount from user
      await tx.user.update({
        where: { id: session.user.id },
        data: {
          balance: {
            decrement: betAmount,
          },
        },
      });

      // Log transaction
      await tx.transaction.create({
        data: {
          userId: session.user.id,
          amount: -betAmount,
          type: "LOSS", // Temporary, will be updated based on match result
          status: "COMPLETED",
          description: `Einsatz für ${game.name}`,
        },
      });

      // Create match
      return tx.match.create({
        data: {
          gameId: game.id,
          player1Id: session.user.id,
          betAmount,
          status: "WAITING",
        },
      });
    });

    return NextResponse.json({ match }, { status: 201 });
  } catch (error) {
    console.error("Error creating match:", error);
    return NextResponse.json(
      { error: "Match konnte nicht erstellt werden" },
      { status: 500 }
    );
  }
}
