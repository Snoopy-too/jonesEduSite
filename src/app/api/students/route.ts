import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// POST - Create student account (no auth required - students self-register)
export async function POST(request: Request) {
  try {
    const { username, displayName, avatar, pin, joinCode } = await request.json()

    // Validation
    if (!username?.trim() || username.length < 3) {
      return NextResponse.json(
        { error: "Username must be at least 3 characters" },
        { status: 400 }
      )
    }

    if (!displayName?.trim()) {
      return NextResponse.json(
        { error: "Display name is required" },
        { status: 400 }
      )
    }

    if (!pin || !/^\d{4}$/.test(pin)) {
      return NextResponse.json(
        { error: "PIN must be 4 digits" },
        { status: 400 }
      )
    }

    // Check username availability
    const existingStudent = await prisma.student.findUnique({
      where: { username: username.toLowerCase().trim() }
    })

    if (existingStudent) {
      return NextResponse.json(
        { error: "Username already taken" },
        { status: 400 }
      )
    }

    // Create student
    const student = await prisma.student.create({
      data: {
        username: username.toLowerCase().trim(),
        displayName: displayName.trim(),
        avatar: avatar || "fox",
        pin
      }
    })

    // If join code provided, enroll in class
    if (joinCode) {
      const classData = await prisma.class.findUnique({
        where: { joinCode: joinCode.toUpperCase() }
      })

      if (classData) {
        await prisma.classEnrollment.create({
          data: {
            studentId: student.id,
            classId: classData.id
          }
        })
      }
    }

    return NextResponse.json({
      id: student.id,
      username: student.username,
      displayName: student.displayName,
      avatar: student.avatar
    }, { status: 201 })
  } catch (error) {
    console.error("Error creating student:", error)
    return NextResponse.json({ error: "Failed to create student" }, { status: 500 })
  }
}
