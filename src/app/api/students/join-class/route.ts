import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { cookies } from "next/headers"

// POST - Join a class with code
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const studentId = cookieStore.get("student_id")?.value

    if (!studentId) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const { joinCode } = await request.json()

    if (!joinCode) {
      return NextResponse.json({ error: "Join code is required" }, { status: 400 })
    }

    const classData = await prisma.class.findUnique({
      where: { joinCode: joinCode.toUpperCase().trim() }
    })

    if (!classData) {
      return NextResponse.json({ error: "Invalid join code" }, { status: 404 })
    }

    if (classData.isArchived) {
      return NextResponse.json({ error: "This class is no longer active" }, { status: 400 })
    }

    // Check if already enrolled
    const existing = await prisma.classEnrollment.findUnique({
      where: {
        studentId_classId: {
          studentId,
          classId: classData.id
        }
      }
    })

    if (existing) {
      return NextResponse.json({ error: "Already enrolled in this class" }, { status: 400 })
    }

    // Enroll student
    await prisma.classEnrollment.create({
      data: {
        studentId,
        classId: classData.id
      }
    })

    return NextResponse.json({
      success: true,
      class: {
        id: classData.id,
        name: classData.name
      }
    })
  } catch (error) {
    console.error("Error joining class:", error)
    return NextResponse.json({ error: "Failed to join class" }, { status: 500 })
  }
}
