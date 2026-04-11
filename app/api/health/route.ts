import { NextResponse } from "next/server";

import { ensureSchema } from "../../../lib/database";

export async function GET() {
  try {
    await ensureSchema();
    return NextResponse.json(
      {
        ok: true,
        service: "wordir",
        timestamp: new Date().toISOString()
      },
      {
        headers: {
          "cache-control": "no-store"
        }
      }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        ok: false,
        service: "wordir",
        error: message
      },
      {
        status: 500,
        headers: {
          "cache-control": "no-store"
        }
      }
    );
  }
}
