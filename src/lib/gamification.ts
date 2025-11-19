import { prisma } from "./prisma"

// XP calculation based on performance
export function calculateXP(score: number, maxScore: number, difficulty: string): number {
  const percentage = (score / maxScore) * 100

  // Base XP for completion
  let baseXP = 10

  // Difficulty multiplier
  const difficultyMultiplier = {
    EASY: 1,
    MEDIUM: 1.5,
    HARD: 2
  }[difficulty] || 1

  // Performance bonus
  let performanceBonus = 0
  if (percentage >= 100) {
    performanceBonus = 20 // Perfect score
  } else if (percentage >= 80) {
    performanceBonus = 10 // Great score
  } else if (percentage >= 60) {
    performanceBonus = 5 // Good score
  }

  return Math.round((baseXP + performanceBonus) * difficultyMultiplier)
}

// Calculate level from total XP
export function calculateLevel(totalXp: number): number {
  // Each level requires 100 XP
  return Math.floor(totalXp / 100) + 1
}

// Update student streak
export async function updateStreak(studentId: string): Promise<number> {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: { lastActiveAt: true, streak: true }
  })

  if (!student) return 0

  const now = new Date()
  const lastActive = student.lastActiveAt

  let newStreak = 1

  if (lastActive) {
    const lastActiveDate = new Date(lastActive)
    const daysDiff = Math.floor(
      (now.getTime() - lastActiveDate.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (daysDiff === 0) {
      // Same day, keep streak
      newStreak = student.streak
    } else if (daysDiff === 1) {
      // Consecutive day, increment streak
      newStreak = student.streak + 1
    }
    // If more than 1 day, streak resets to 1
  }

  await prisma.student.update({
    where: { id: studentId },
    data: {
      streak: newStreak,
      lastActiveAt: now
    }
  })

  return newStreak
}

// Award XP to student and check level up
export async function awardXP(studentId: string, xpAmount: number): Promise<{
  newTotalXp: number
  newLevel: number
  leveledUp: boolean
}> {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: { totalXp: true, level: true }
  })

  if (!student) {
    throw new Error("Student not found")
  }

  const newTotalXp = student.totalXp + xpAmount
  const newLevel = calculateLevel(newTotalXp)
  const leveledUp = newLevel > student.level

  await prisma.student.update({
    where: { id: studentId },
    data: {
      totalXp: newTotalXp,
      level: newLevel
    }
  })

  return { newTotalXp, newLevel, leveledUp }
}

// Check and award achievements
export async function checkAchievements(studentId: string): Promise<string[]> {
  const earnedAchievements: string[] = []

  // Get student data
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: {
      achievements: true,
      progress: true
    }
  })

  if (!student) return []

  // Get all achievements
  const allAchievements = await prisma.achievement.findMany()

  for (const achievement of allAchievements) {
    // Skip if already earned
    if (student.achievements.some(a => a.achievementId === achievement.id)) {
      continue
    }

    const requirement = achievement.requirement as any
    let earned = false

    switch (requirement.type) {
      case "first_activity":
        earned = student.progress.length >= 1
        break
      case "activities_completed":
        earned = student.progress.filter(p => p.isCompleted).length >= requirement.value
        break
      case "perfect_scores":
        earned = student.progress.filter(p => p.percentage === 100).length >= requirement.value
        break
      case "streak":
        earned = student.streak >= requirement.value
        break
      case "total_xp":
        earned = student.totalXp >= requirement.value
        break
      case "level":
        earned = student.level >= requirement.value
        break
    }

    if (earned) {
      // Award achievement
      await prisma.studentAchievement.create({
        data: {
          studentId,
          achievementId: achievement.id
        }
      })

      // Award achievement XP
      await awardXP(studentId, achievement.xpReward)

      earnedAchievements.push(achievement.name)
    }
  }

  return earnedAchievements
}

// Record activity progress
export async function recordProgress(
  studentId: string,
  activityId: string,
  score: number,
  maxScore: number,
  timeSpent: number = 0
): Promise<{
  xpEarned: number
  newAchievements: string[]
  leveledUp: boolean
}> {
  // Get activity for difficulty
  const activity = await prisma.activity.findUnique({
    where: { id: activityId },
    select: { difficulty: true }
  })

  if (!activity) {
    throw new Error("Activity not found")
  }

  const percentage = Math.round((score / maxScore) * 100)
  const xpEarned = calculateXP(score, maxScore, activity.difficulty)

  // Check for existing progress
  const existingProgress = await prisma.activityProgress.findUnique({
    where: {
      studentId_activityId: {
        studentId,
        activityId
      }
    }
  })

  if (existingProgress) {
    // Update if better score
    if (score > existingProgress.score) {
      await prisma.activityProgress.update({
        where: { id: existingProgress.id },
        data: {
          score,
          maxScore,
          percentage,
          timeSpent: timeSpent || existingProgress.timeSpent,
          attempts: existingProgress.attempts + 1,
          isCompleted: true,
          completedAt: new Date(),
          xpEarned: existingProgress.xpEarned + xpEarned
        }
      })
    } else {
      // Just increment attempts
      await prisma.activityProgress.update({
        where: { id: existingProgress.id },
        data: {
          attempts: existingProgress.attempts + 1
        }
      })
    }
  } else {
    // Create new progress
    await prisma.activityProgress.create({
      data: {
        studentId,
        activityId,
        score,
        maxScore,
        percentage,
        timeSpent,
        isCompleted: true,
        completedAt: new Date(),
        xpEarned
      }
    })
  }

  // Award XP
  const { leveledUp } = await awardXP(studentId, xpEarned)

  // Update streak
  await updateStreak(studentId)

  // Check achievements
  const newAchievements = await checkAchievements(studentId)

  return { xpEarned, newAchievements, leveledUp }
}
