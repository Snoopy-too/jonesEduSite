import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { cookies } from "next/headers"

// GET - Get current student profile
export async function GET() {
  try {
    const cookieStore = await cookies()
    const studentId = cookieStore.get("student_id")?.value

    if (!studentId) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        classes: {
          include: {
            class: {
              select: {
                id: true,
                name: true,
                gradeLevel: true
              }
            }
          }
        },
        achievements: {
          include: {
            achievement: true
          },
          orderBy: { earnedAt: "desc" }
        },
        progress: {
          include: {
            activity: {
              select: {
                id: true,
                title: true,
                slug: true,
                type: true
              }
            }
          },
          orderBy: { updatedAt: "desc" },
          take: 10
        }
      }
    })

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 })
    }

    return NextResponse.json({
      id: student.id,
      username: student.username,
      displayName: student.displayName,
      avatar: student.avatar,
      totalXp: student.totalXp,
      level: student.level,
      streak: student.streak,
      classes: student.classes.map(e => e.class),
      achievements: student.achievements.map(a => ({
        ...a.achievement,
        earnedAt: a.earnedAt
      })),
      recentProgress: student.progress
    })
  } catch (error) {
    console.error("Error fetching student:", error)
    return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 })
  }
}
