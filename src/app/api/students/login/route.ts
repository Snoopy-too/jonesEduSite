import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { cookies } from "next/headers"

// POST - Student login
export async function POST(request: Request) {
  try {
    const { username, pin } = await request.json()

    if (!username || !pin) {
      return NextResponse.json(
        { error: "Username and PIN are required" },
        { status: 400 }
      )
    }

    const student = await prisma.student.findUnique({
      where: { username: username.toLowerCase().trim() },
      include: {
        classes: {
          include: {
            class: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    })

    if (!student || student.pin !== pin) {
      return NextResponse.json(
        { error: "Invalid username or PIN" },
        { status: 401 }
      )
    }

    // Update last active
    await prisma.student.update({
      where: { id: student.id },
      data: { lastActiveAt: new Date() }
    })

    // Set student session cookie
    const cookieStore = await cookies()
    cookieStore.set("student_id", student.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7 // 7 days
    })

    return NextResponse.json({
      id: student.id,
      username: student.username,
      displayName: student.displayName,
      avatar: student.avatar,
      totalXp: student.totalXp,
      level: student.level,
      streak: student.streak,
      classes: student.classes.map(e => e.class)
    })
  } catch (error) {
    console.error("Error logging in student:", error)
    return NextResponse.json({ error: "Login failed" }, { status: 500 })
  }
}
