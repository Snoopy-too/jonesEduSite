import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const activitySchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  type: z.enum([
    "MULTIPLE_CHOICE",
    "FILL_IN_BLANKS",
    "MATCHING",
    "FLASHCARDS",
    "LISTENING",
    "SPEAKING",
  ]),
  content: z.any(), // JSON content varies by type
  published: z.boolean().default(false),
})

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = activitySchema.parse(body)

    // Generate slug from title
    const slug = validatedData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      + "-" + Math.random().toString(36).substring(2, 8)

    const activity = await prisma.activity.create({
      data: {
        title: validatedData.title,
        slug,
        description: validatedData.description || null,
        type: validatedData.type,
        difficulty: validatedData.difficulty,
        content: validatedData.content,
        published: validatedData.published,
        publishedAt: validatedData.published ? new Date() : null,
        userId: session.user.id,
      },
    })

    return NextResponse.json(activity, { status: 201 })
  } catch (error) {
    console.error("Error creating activity:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const published = searchParams.get("published")

  try {
    const activities = await prisma.activity.findMany({
      where: published === "true" ? { published: true } : undefined,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        categories: true,
        tags: true,
      },
    })

    return NextResponse.json(activities)
  } catch (error) {
    console.error("Error fetching activities:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
