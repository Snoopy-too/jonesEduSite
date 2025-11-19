import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { cookies } from "next/headers"
import { recordProgress } from "@/lib/gamification"

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const body = await request.json()
    const { score, totalQuestions, timeSpent } = body

    // Increment play count
    await prisma.activity.update({
      where: { id },
      data: {
        playCount: { increment: 1 },
      },
    })

    // Check if student is logged in
    const cookieStore = await cookies()
    const studentId = cookieStore.get("student_id")?.value

    if (studentId && score !== undefined && totalQuestions !== undefined) {
      // Record progress and award XP
      const result = await recordProgress(
        studentId,
        id,
        score,
        totalQuestions,
        timeSpent || 0
      )

      return NextResponse.json({
        success: true,
        xpEarned: result.xpEarned,
        leveledUp: result.leveledUp,
        newAchievements: result.newAchievements
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error tracking completion:", error)
    return NextResponse.json(
      { error: "Failed to track completion" },
      { status: 500 }
    )
  }
}
