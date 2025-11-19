"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { PlusCircle, Users, ClipboardList, Archive, Trash2, Copy } from "lucide-react"

type Class = {
  id: string
  name: string
  description: string | null
  joinCode: string
  gradeLevel: string | null
  isArchived: boolean
  createdAt: string
  _count: {
    students: number
    assignments: number
  }
}

export default function ClassesPage() {
  const [classes, setClasses] = useState<Class[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [newClassName, setNewClassName] = useState("")
  const [newClassDescription, setNewClassDescription] = useState("")
  const [newClassGrade, setNewClassGrade] = useState("")
  const [creating, setCreating] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    try {
      const res = await fetch("/api/classes")
      if (res.ok) {
        const data = await res.json()
        setClasses(data)
      }
    } catch (error) {
      console.error("Error fetching classes:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newClassName.trim()) return

    setCreating(true)
    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newClassName,
          description: newClassDescription,
          gradeLevel: newClassGrade
        })
      })

      if (res.ok) {
        setShowCreate(false)
        setNewClassName("")
        setNewClassDescription("")
        setNewClassGrade("")
        fetchClasses()
      }
    } catch (error) {
      console.error("Error creating class:", error)
    } finally {
      setCreating(false)
    }
  }

  const handleArchive = async (id: string, archive: boolean) => {
    try {
      await fetch(`/api/classes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived: archive })
      })
      fetchClasses()
    } catch (error) {
      console.error("Error archiving class:", error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this class? This cannot be undone.")) return

    try {
      await fetch(`/api/classes/${id}`, { method: "DELETE" })
      fetchClasses()
    } catch (error) {
      console.error("Error deleting class:", error)
    }
  }

  const copyJoinCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const activeClasses = classes.filter(c => !c.isArchived)
  const archivedClasses = classes.filter(c => c.isArchived)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading classes...</div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Classes</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <PlusCircle size={20} />
          New Class
        </button>
      </div>

      {/* Create Class Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Create New Class</h2>
            <form onSubmit={handleCreate}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Class Name *
                  </label>
                  <input
                    type="text"
                    value={newClassName}
                    onChange={(e) => setNewClassName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., English 101"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Grade Level
                  </label>
                  <input
                    type="text"
                    value={newClassGrade}
                    onChange={(e) => setNewClassGrade(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Grade 3 or Ages 7-9"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={newClassDescription}
                    onChange={(e) => setNewClassDescription(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                    placeholder="Brief description"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
                >
                  {creating ? "Creating..." : "Create Class"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Active Classes */}
      {activeClasses.length === 0 && archivedClasses.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users size={32} className="text-blue-500" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No classes yet</h2>
          <p className="text-gray-600 mb-6">Create your first class to start adding students and activities.</p>
          <button
            onClick={() => setShowCreate(true)}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Create Your First Class
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {activeClasses.map((cls) => (
              <div key={cls.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{cls.name}</h3>
                    {cls.gradeLevel && (
                      <p className="text-sm text-gray-500">{cls.gradeLevel}</p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleArchive(cls.id, true)}
                      className="p-1 text-gray-400 hover:text-gray-600"
                      title="Archive"
                    >
                      <Archive size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(cls.id)}
                      className="p-1 text-gray-400 hover:text-red-600"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {cls.description && (
                  <p className="text-sm text-gray-600 mb-4">{cls.description}</p>
                )}

                <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                  <div className="flex items-center gap-1">
                    <Users size={16} />
                    <span>{cls._count.students} students</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <ClipboardList size={16} />
                    <span>{cls._count.assignments} tasks</span>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-3 mb-4">
                  <p className="text-xs text-gray-500 mb-1">Join Code</p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-mono font-bold tracking-wider text-gray-900">
                      {cls.joinCode}
                    </span>
                    <button
                      onClick={() => copyJoinCode(cls.joinCode)}
                      className="p-1 text-gray-400 hover:text-gray-600"
                      title="Copy code"
                    >
                      {copiedCode === cls.joinCode ? (
                        <span className="text-green-500 text-xs">Copied!</span>
                      ) : (
                        <Copy size={16} />
                      )}
                    </button>
                  </div>
                </div>

                <Link
                  href={`/admin/classes/${cls.id}`}
                  className="block text-center px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 font-medium"
                >
                  Manage Class
                </Link>
              </div>
            ))}
          </div>

          {/* Archived Classes */}
          {archivedClasses.length > 0 && (
            <div className="mt-8">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">Archived Classes</h2>
              <div className="space-y-2">
                {archivedClasses.map((cls) => (
                  <div key={cls.id} className="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
                    <div>
                      <span className="font-medium text-gray-700">{cls.name}</span>
                      <span className="text-sm text-gray-500 ml-2">
                        ({cls._count.students} students)
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleArchive(cls.id, false)}
                        className="text-sm text-blue-600 hover:text-blue-800"
                      >
                        Restore
                      </button>
                      <button
                        onClick={() => handleDelete(cls.id)}
                        className="text-sm text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
