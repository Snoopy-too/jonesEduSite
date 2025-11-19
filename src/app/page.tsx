import Link from "next/link"

export default function Home() {
  return (
    <div className="relative flex min-h-screen w-full flex-col">
      <div className="layout-container flex h-full grow flex-col">
        <div className="px-4 sm:px-8 md:px-20 lg:px-40 flex flex-1 justify-center py-5">
          <div className="layout-content-container flex flex-col max-w-[960px] flex-1">
            {/* Header */}
            <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-b-[#244724] px-4 md:px-10 py-3">
              <div className="flex items-center gap-4 text-white">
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
              </div>
              <div className="flex gap-2">
                <Link
                  href="/play"
                  className="flex cursor-pointer items-center justify-center overflow-hidden rounded-xl h-10 bg-primary text-[#112111] gap-2 text-sm font-bold leading-normal tracking-[0.015em] px-4 hover:bg-primary/90 transition-colors"
                >
                  <span className="material-symbols-outlined text-[20px]">person</span>
                  <span className="hidden sm:inline">Student</span>
                </Link>
                <Link
                  href="/admin"
                  className="flex cursor-pointer items-center justify-center overflow-hidden rounded-xl h-10 bg-[#244724] text-white gap-2 text-sm font-bold leading-normal tracking-[0.015em] px-4 hover:bg-[#2d5a2d] transition-colors"
                >
                  <span className="material-symbols-outlined text-white text-[20px]">school</span>
                  <span className="hidden sm:inline">Teacher</span>
                </Link>
              </div>
            </header>

            {/* Main Content */}
            <main className="flex flex-col gap-8 md:gap-12 mt-8 px-4">
              {/* Hero Section */}
              <div className="flex flex-col items-center gap-6 text-center">
                <div className="flex items-center justify-center size-24 bg-primary rounded-2xl shadow-lg">
                  <span className="material-symbols-outlined text-[#112111] text-6xl">
                    celebration
                  </span>
                </div>
                <div>
                  <h1 className="text-white text-4xl md:text-5xl font-bold leading-tight tracking-[-0.015em] mb-4">
                    Learn English Through
                    <span className="text-primary"> Fun Games!</span>
                  </h1>
                  <p className="text-white/80 text-lg md:text-xl max-w-2xl">
                    Practice vocabulary, grammar, and more with interactive activities designed just for you!
                  </p>
                </div>
                <Link
                  href="/activities"
                  className="flex cursor-pointer items-center justify-center overflow-hidden rounded-xl h-14 px-8 bg-primary text-[#112111] text-xl font-bold leading-normal tracking-[0.015em] transition-transform hover:scale-105 active:scale-100 shadow-lg"
                >
                  <span className="truncate">Start Playing Now!</span>
                </Link>
              </div>

              {/* Features Grid */}
              <div className="flex flex-col items-center gap-6 pt-6">
                <h2 className="text-white text-2xl font-bold leading-tight tracking-[-0.015em] text-center">
                  Choose Your Adventure!
                </h2>
                <div className="grid w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <Link href="/activities">
                    <div className="flex flex-col items-center gap-4 p-6 bg-[#244724]/80 border-2 border-transparent hover:border-primary rounded-xl cursor-pointer transition-all duration-300 transform hover:-translate-y-1">
                      <div className="flex items-center justify-center size-20 bg-pink-400 rounded-lg text-[#112111]">
                        <span className="material-symbols-outlined text-5xl">quiz</span>
                      </div>
                      <div className="text-center">
                        <h3 className="text-white text-lg font-bold mb-1">Multiple Choice</h3>
                        <p className="text-white/70 text-sm">Test your knowledge with fun quizzes</p>
                      </div>
                    </div>
                  </Link>

                  <Link href="/activities">
                    <div className="flex flex-col items-center gap-4 p-6 bg-[#244724]/80 border-2 border-transparent hover:border-primary rounded-xl cursor-pointer transition-all duration-300 transform hover:-translate-y-1">
                      <div className="flex items-center justify-center size-20 bg-blue-400 rounded-lg text-[#112111]">
                        <span className="material-symbols-outlined text-5xl">edit_note</span>
                      </div>
                      <div className="text-center">
                        <h3 className="text-white text-lg font-bold mb-1">Fill in the Blanks</h3>
                        <p className="text-white/70 text-sm">Complete sentences and learn</p>
                      </div>
                    </div>
                  </Link>

                  <Link href="/activities">
                    <div className="flex flex-col items-center gap-4 p-6 bg-[#244724]/80 border-2 border-transparent hover:border-primary rounded-xl cursor-pointer transition-all duration-300 transform hover:-translate-y-1">
                      <div className="flex items-center justify-center size-20 bg-purple-400 rounded-lg text-[#112111]">
                        <span className="material-symbols-outlined text-5xl">compare_arrows</span>
                      </div>
                      <div className="text-center">
                        <h3 className="text-white text-lg font-bold mb-1">Matching Games</h3>
                        <p className="text-white/70 text-sm">Match words with meanings</p>
                      </div>
                    </div>
                  </Link>

                  <Link href="/activities">
                    <div className="flex flex-col items-center gap-4 p-6 bg-[#244724]/80 border-2 border-transparent hover:border-primary rounded-xl cursor-pointer transition-all duration-300 transform hover:-translate-y-1">
                      <div className="flex items-center justify-center size-20 bg-orange-400 rounded-lg text-[#112111]">
                        <span className="material-symbols-outlined text-5xl">style</span>
                      </div>
                      <div className="text-center">
                        <h3 className="text-white text-lg font-bold mb-1">Flashcards</h3>
                        <p className="text-white/70 text-sm">Study vocabulary with cards</p>
                      </div>
                    </div>
                  </Link>

                  <Link href="/activities">
                    <div className="flex flex-col items-center gap-4 p-6 bg-[#244724]/80 border-2 border-transparent hover:border-primary rounded-xl cursor-pointer transition-all duration-300 transform hover:-translate-y-1">
                      <div className="flex items-center justify-center size-20 bg-yellow-400 rounded-lg text-[#112111]">
                        <span className="material-symbols-outlined text-5xl">shuffle</span>
                      </div>
                      <div className="text-center">
                        <h3 className="text-white text-lg font-bold mb-1">Word Scramble</h3>
                        <p className="text-white/70 text-sm">Unscramble letters to form words</p>
                      </div>
                    </div>
                  </Link>

                  <div className="flex flex-col items-center gap-4 p-6 bg-[#244724]/50 border-2 border-[#346534]/50 rounded-xl opacity-60">
                    <div className="flex items-center justify-center size-20 bg-green-400 rounded-lg text-[#112111]">
                      <span className="material-symbols-outlined text-5xl">headphones</span>
                    </div>
                    <div className="text-center">
                      <h3 className="text-white text-lg font-bold mb-1">Listening Practice</h3>
                      <p className="text-white/70 text-sm">Improve your listening skills</p>
                      <span className="inline-block mt-2 px-3 py-1 bg-yellow-500/20 text-yellow-300 text-xs rounded-full">
                        Coming Soon
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Call to Action */}
              <div className="flex flex-col items-center gap-4 p-8 bg-[#244724]/50 border border-[#346534] rounded-xl mb-8">
                <span className="material-symbols-outlined text-primary text-6xl">rocket_launch</span>
                <h3 className="text-white text-2xl font-bold text-center">
                  Ready to Start Learning?
                </h3>
                <p className="text-white/80 text-center max-w-md">
                  Jump into any activity and start practicing your English skills today!
                </p>
                <Link
                  href="/activities"
                  className="flex cursor-pointer items-center justify-center overflow-hidden rounded-xl h-12 px-8 bg-primary text-[#112111] text-lg font-bold leading-normal tracking-[0.015em] transition-transform hover:scale-105 active:scale-100"
                >
                  Browse All Activities
                </Link>
              </div>
            </main>
          </div>
        </div>
      </div>
    </div>
  )
}
