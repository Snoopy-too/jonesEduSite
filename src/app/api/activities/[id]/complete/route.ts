import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params

    // Increment play count
    await prisma.activity.update({
      where: { id },
      data: {
        playCount: { increment: 1 },
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error tracking completion:", error)
    return NextResponse.json(
      { error: "Failed to track completion" },
      { status: 500 }
    )
  }
}
