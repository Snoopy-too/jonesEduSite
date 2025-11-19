import { NextResponse } from "next/server"
import { cookies } from "next/headers"

// POST - Logout student
export async function POST() {
  try {
    const cookieStore = await cookies()
    cookieStore.delete("student_id")

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error logging out:", error)
    return NextResponse.json({ error: "Logout failed" }, { status: 500 })
  }
}
