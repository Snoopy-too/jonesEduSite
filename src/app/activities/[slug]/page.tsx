import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import Link from "next/link"
import MultipleChoicePlayer from "@/components/activities/MultipleChoicePlayer"
import FillInBlanksPlayer from "@/components/activities/FillInBlanksPlayer"
import MatchingPlayer from "@/components/activities/MatchingPlayer"
import FlashcardsPlayer from "@/components/activities/FlashcardsPlayer"
import WordScramblePlayer from "@/components/activities/WordScramblePlayer"

export default async function ActivityPlayerPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const activity = await prisma.activity.findUnique({
    where: { slug },
    include: {
      categories: true,
      tags: true,
    },
  })

  if (!activity || !activity.published) {
    notFound()
  }

  // Increment view count
  await prisma.activity.update({
    where: { id: activity.id },
    data: { viewCount: { increment: 1 } },
  })

  const iconColors = {
    MULTIPLE_CHOICE: "bg-pink-400",
    FILL_IN_BLANKS: "bg-blue-400",
    MATCHING: "bg-purple-400",
    FLASHCARDS: "bg-orange-400",
    WORD_SCRAMBLE: "bg-yellow-400",
    LISTENING: "bg-green-400",
    SPEAKING: "bg-red-400",
  }

  const icons = {
    MULTIPLE_CHOICE: "quiz",
    FILL_IN_BLANKS: "edit_note",
    MATCHING: "compare_arrows",
    FLASHCARDS: "style",
    WORD_SCRAMBLE: "shuffle",
    LISTENING: "headphones",
    SPEAKING: "mic",
  }

  const difficultyColors = {
    EASY: "bg-green-500/20 text-green-300 border-green-500/30",
    MEDIUM: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    HARD: "bg-red-500/20 text-red-300 border-red-500/30",
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col">
      <div className="layout-container flex h-full grow flex-col">
        <div className="px-4 sm:px-8 md:px-20 lg:px-40 flex flex-1 justify-center py-5">
          <div className="layout-content-container flex flex-col max-w-[960px] flex-1">
            {/* Header */}
            <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-b-[#244724] px-4 md:px-10 py-3 mb-6">
              <Link href="/" className="flex items-center gap-4 text-white">
                <div className="size-6 text-primary">
                  <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M36.7273 44C33.9891 44 31.6043 39.8386 30.3636 33.69C29.123 39.8386 26.7382 44 24 44C21.2618 44 18.877 39.8386 17.6364 33.69C16.3957 39.8386 14.0109 44 11.2727 44C7.25611 44 4 35.0457 4 24C4 12.9543 7.25611 4 11.2727 4C14.0109 4 16.3957 8.16144 17.6364 14.31C18.877 8.16144 21.2618 4 24 4C26.7382 4 29.123 8.16144 30.3636 14.31C31.6043 8.16144 33.9891 4 36.7273 4C40.7439 4 44 12.9543 44 24C44 35.0457 40.7439 44 36.7273 44Z"
                      fill="currentColor"
                    />
                  </svg>
                </div>
                <h2 className="text-white text-lg font-bold leading-tight tracking-[-0.015em] hidden sm:block">
                  Activity Fun Time!
                </h2>
              </Link>
              <Link
                href="/activities"
                className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">arrow_back</span>
                <span className="hidden sm:inline text-sm font-bold">All Activities</span>
              </Link>
            </header>

            {/* Main Content */}
            <main className="flex flex-col gap-6 px-4 pb-12">
              {/* Activity Header */}
              <div className="flex gap-4 p-6 bg-[#244724]/60 border border-[#346534] rounded-xl">
                <div
                  className={`flex-shrink-0 flex items-center justify-center size-20 ${
                    iconColors[activity.type as keyof typeof iconColors] || "bg-gray-400"
                  } rounded-lg text-[#112111]`}
                >
                  <span className="material-symbols-outlined text-5xl">
                    {icons[activity.type as keyof typeof icons] || "sports_esports"}
                  </span>
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h1 className="text-white text-2xl md:text-3xl font-bold leading-tight">
                      {activity.title}
                    </h1>
                    <span
                      className={`flex-shrink-0 px-3 py-1 rounded-full text-sm font-bold border ${
                        difficultyColors[activity.difficulty as keyof typeof difficultyColors]
                      }`}
                    >
                      {activity.difficulty}
                    </span>
                  </div>

                  {activity.description && (
                    <p className="text-white/80 text-base mb-3">{activity.description}</p>
                  )}

                  <div className="flex items-center gap-4 text-white/50 text-sm">
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-base">visibility</span>
                      <span>{activity.viewCount} views</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-base">play_circle</span>
                      <span>{activity.playCount} plays</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Activity Player */}
              {activity.type === "MULTIPLE_CHOICE" && (
                <MultipleChoicePlayer content={activity.content as any} activityId={activity.id} />
              )}

              {activity.type === "FILL_IN_BLANKS" && (
                <FillInBlanksPlayer content={activity.content as any} activityId={activity.id} />
              )}

              {activity.type === "MATCHING" && (
                <MatchingPlayer content={activity.content as any} activityId={activity.id} />
              )}

              {activity.type === "FLASHCARDS" && (
                <FlashcardsPlayer content={activity.content as any} activityId={activity.id} />
              )}

              {activity.type === "WORD_SCRAMBLE" && (
                <WordScramblePlayer content={activity.content as any} activityId={activity.id} />
              )}

              {!["MULTIPLE_CHOICE", "FILL_IN_BLANKS", "MATCHING", "FLASHCARDS", "WORD_SCRAMBLE"].includes(activity.type) && (
                <div className="flex flex-col items-center gap-6 p-12 bg-[#244724]/50 border border-[#346534] rounded-xl text-center">
                  <span className="material-symbols-outlined text-white/40 text-8xl">construction</span>
                  <div>
                    <h2 className="text-white text-2xl font-bold mb-2">
                      Coming Soon!
                    </h2>
                    <p className="text-white/70">This activity type is under development.</p>
                  </div>
                  <Link
                    href="/activities"
                    className="flex cursor-pointer items-center justify-center overflow-hidden rounded-xl h-12 px-6 bg-primary text-[#112111] text-base font-bold leading-normal tracking-[0.015em] transition-transform hover:scale-105"
                  >
                    Browse Other Activities
                  </Link>
                </div>
              )}
            </main>
          </div>
        </div>
      </div>
    </div>
  )
}
