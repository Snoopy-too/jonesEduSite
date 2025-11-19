"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

const avatars = [
  { id: "fox", name: "Fox", color: "bg-orange-400" },
  { id: "bear", name: "Bear", color: "bg-amber-600" },
  { id: "rabbit", name: "Rabbit", color: "bg-pink-400" },
  { id: "owl", name: "Owl", color: "bg-purple-400" },
  { id: "cat", name: "Cat", color: "bg-gray-400" },
  { id: "dog", name: "Dog", color: "bg-yellow-400" },
  { id: "panda", name: "Panda", color: "bg-gray-800" },
  { id: "lion", name: "Lion", color: "bg-yellow-600" },
]

export default function StudentPortalPage() {
  const router = useRouter()
  const [mode, setMode] = useState<"login" | "signup">("login")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Login state
  const [username, setUsername] = useState("")
  const [pin, setPin] = useState("")

  // Signup state
  const [newUsername, setNewUsername] = useState("")
  const [displayName, setDisplayName] = useState("")
  const [newPin, setNewPin] = useState("")
  const [confirmPin, setConfirmPin] = useState("")
  const [selectedAvatar, setSelectedAvatar] = useState("fox")
  const [joinCode, setJoinCode] = useState("")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/students/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, pin })
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Login failed")
        return
      }

      router.push("/play/dashboard")
    } catch (err) {
      setError("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (newPin !== confirmPin) {
      setError("PINs don't match")
      return
    }

    if (!/^\d{4}$/.test(newPin)) {
      setError("PIN must be 4 digits")
      return
    }

    setLoading(true)

    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: newUsername,
          displayName,
          avatar: selectedAvatar,
          pin: newPin,
          joinCode
        })
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Signup failed")
        return
      }

      // Auto-login after signup
      const loginRes = await fetch("/api/students/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: newUsername, pin: newPin })
      })

      if (loginRes.ok) {
        router.push("/play/dashboard")
      }
    } catch (err) {
      setError("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col">
      <div className="layout-container flex h-full grow flex-col">
        <div className="px-4 sm:px-8 md:px-20 lg:px-40 flex flex-1 justify-center py-5">
          <div className="layout-content-container flex flex-col max-w-[480px] flex-1">
            {/* Header */}
            <header className="flex items-center justify-between py-3 mb-8">
              <Link href="/" className="flex items-center gap-4 text-white">
                <div className="size-8 text-primary">
                  <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M36.7273 44C33.9891 44 31.6043 39.8386 30.3636 33.69C29.123 39.8386 26.7382 44 24 44C21.2618 44 18.877 39.8386 17.6364 33.69C16.3957 39.8386 14.0109 44 11.2727 44C7.25611 44 4 35.0457 4 24C4 12.9543 7.25611 4 11.2727 4C14.0109 4 16.3957 8.16144 17.6364 14.31C18.877 8.16144 21.2618 4 24 4C26.7382 4 29.123 8.16144 30.3636 14.31C31.6043 8.16144 33.9891 4 36.7273 4C40.7439 4 44 12.9543 44 24C44 35.0457 40.7439 44 36.7273 44Z"
                      fill="currentColor"
                    />
                  </svg>
                </div>
                <h2 className="text-white text-xl font-bold">Student Portal</h2>
              </Link>
            </header>

            {/* Main Content */}
            <main className="flex flex-col gap-6">
              <div className="text-center mb-4">
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {mode === "login" ? "Welcome Back!" : "Join the Fun!"}
                </h1>
                <p className="text-white/70">
                  {mode === "login"
                    ? "Enter your username and PIN to continue learning"
                    : "Create your account to start playing"}
                </p>
              </div>

              {error && (
                <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl">
                  {error}
                </div>
              )}

              {/* Mode Toggle */}
              <div className="flex bg-[#244724]/60 rounded-xl p-1">
                <button
                  onClick={() => setMode("login")}
                  className={`flex-1 py-3 rounded-lg font-bold transition-all ${
                    mode === "login"
                      ? "bg-primary text-[#112111]"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => setMode("signup")}
                  className={`flex-1 py-3 rounded-lg font-bold transition-all ${
                    mode === "signup"
                      ? "bg-primary text-[#112111]"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {/* Login Form */}
              {mode === "login" && (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-white/80 mb-2">
                      Username
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-4 py-3 bg-[#112111] border border-[#346534] rounded-xl text-white placeholder-white/40 focus:border-primary focus:outline-none"
                      placeholder="Your username"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-white/80 mb-2">
                      PIN
                    </label>
                    <input
                      type="password"
                      value={pin}
                      onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      className="w-full px-4 py-3 bg-[#112111] border border-[#346534] rounded-xl text-white text-center text-2xl tracking-[0.5em] placeholder-white/40 focus:border-primary focus:outline-none"
                      placeholder="****"
                      maxLength={4}
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-primary text-[#112111] rounded-xl text-lg font-bold transition-transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                  >
                    {loading ? "Signing in..." : "Let's Go!"}
                  </button>
                </form>
              )}

              {/* Signup Form */}
              {mode === "signup" && (
                <form onSubmit={handleSignup} className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-white/80 mb-2">
                      Choose Your Avatar
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {avatars.map((avatar) => (
                        <button
                          key={avatar.id}
                          type="button"
                          onClick={() => setSelectedAvatar(avatar.id)}
                          className={`p-3 rounded-xl transition-all ${
                            selectedAvatar === avatar.id
                              ? "ring-2 ring-primary ring-offset-2 ring-offset-[#112111] scale-110"
                              : "hover:scale-105"
                          }`}
                        >
                          <div className={`w-full aspect-square ${avatar.color} rounded-lg flex items-center justify-center text-white text-lg font-bold`}>
                            {avatar.name.charAt(0)}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-white/80 mb-2">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-4 py-3 bg-[#112111] border border-[#346534] rounded-xl text-white placeholder-white/40 focus:border-primary focus:outline-none"
                      placeholder="What should we call you?"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-white/80 mb-2">
                      Username
                    </label>
                    <input
                      type="text"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                      className="w-full px-4 py-3 bg-[#112111] border border-[#346534] rounded-xl text-white placeholder-white/40 focus:border-primary focus:outline-none"
                      placeholder="Choose a username"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-bold text-white/80 mb-2">
                        Create PIN
                      </label>
                      <input
                        type="password"
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                        className="w-full px-4 py-3 bg-[#112111] border border-[#346534] rounded-xl text-white text-center text-xl tracking-widest placeholder-white/40 focus:border-primary focus:outline-none"
                        placeholder="****"
                        maxLength={4}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-white/80 mb-2">
                        Confirm PIN
                      </label>
                      <input
                        type="password"
                        value={confirmPin}
                        onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                        className="w-full px-4 py-3 bg-[#112111] border border-[#346534] rounded-xl text-white text-center text-xl tracking-widest placeholder-white/40 focus:border-primary focus:outline-none"
                        placeholder="****"
                        maxLength={4}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-white/80 mb-2">
                      Class Code (Optional)
                    </label>
                    <input
                      type="text"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      className="w-full px-4 py-3 bg-[#112111] border border-[#346534] rounded-xl text-white text-center text-xl tracking-widest placeholder-white/40 focus:border-primary focus:outline-none"
                      placeholder="ABCD12"
                      maxLength={6}
                    />
                    <p className="text-xs text-white/50 mt-1">Got a code from your teacher? Enter it here!</p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-primary text-[#112111] rounded-xl text-lg font-bold transition-transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                  >
                    {loading ? "Creating account..." : "Create Account"}
                  </button>
                </form>
              )}

              {/* Guest Play */}
              <div className="text-center">
                <p className="text-white/50 text-sm mb-2">Just want to explore?</p>
                <Link
                  href="/activities"
                  className="text-primary hover:text-primary/80 font-medium"
                >
                  Play as Guest
                </Link>
              </div>
            </main>
          </div>
        </div>
      </div>
    </div>
  )
}
