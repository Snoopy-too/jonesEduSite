import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

// POST - Create assignment
export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { activityId, classId, dueDate, isRequired, maxAttempts } = await request.json()

    if (!activityId || !classId) {
      return NextResponse.json(
        { error: "Activity and class are required" },
        { status: 400 }
      )
    }

    // Verify teacher owns the class
    const classData = await prisma.class.findUnique({
      where: { id: classId }
    })

    if (!classData || classData.teacherId !== session.user.id) {
      return NextResponse.json({ error: "Class not found" }, { status: 404 })
    }

    // Check if assignment already exists
    const existing = await prisma.assignment.findUnique({
      where: {
        activityId_classId: {
          activityId,
          classId
        }
      }
    })

    if (existing) {
      return NextResponse.json(
        { error: "Activity already assigned to this class" },
        { status: 400 }
      )
    }

    const assignment = await prisma.assignment.create({
      data: {
        activityId,
        classId,
        dueDate: dueDate ? new Date(dueDate) : null,
        isRequired: isRequired ?? true,
        maxAttempts: maxAttempts || null
      },
      include: {
        activity: {
          select: {
            title: true,
            type: true
          }
        }
      }
    })

    return NextResponse.json(assignment, { status: 201 })
  } catch (error) {
    console.error("Error creating assignment:", error)
    return NextResponse.json({ error: "Failed to create assignment" }, { status: 500 })
  }
}
