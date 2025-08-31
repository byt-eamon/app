"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Plus, Target, Calendar, Trash2, Check, X, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react"

interface Goal {
  id: string
  title: string
  description: string
  category: "habit" | "goal"
  frequency: "daily" | "weekly" | "monthly"
  createdAt: Date
}

interface DailyEntry {
  goalId: string
  date: string
  completed: boolean
  notes?: string
}

type ViewMode = "goals" | "tracker"
type TrackerView = "list" | "calendar"

export default function DisciplineApp() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [dailyEntries, setDailyEntries] = useState<DailyEntry[]>([])
  const [currentView, setCurrentView] = useState<ViewMode>("goals")
  const [trackerView, setTrackerView] = useState<TrackerView>("list")
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null)
  const [calendarDate, setCalendarDate] = useState(new Date())
  const [showAddForm, setShowAddForm] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "habit" as "habit" | "goal",
    frequency: "daily" as "daily" | "weekly" | "monthly",
  })

  const today = new Date().toISOString().split("T")[0]

  const handleAddGoal = () => {
    if (!formData.title.trim()) return

    const newGoal: Goal = {
      id: Date.now().toString(),
      title: formData.title,
      description: formData.description,
      category: formData.category,
      frequency: formData.frequency,
      createdAt: new Date(),
    }

    setGoals([...goals, newGoal])
    setFormData({ title: "", description: "", category: "habit", frequency: "daily" })
    setShowAddForm(false)
  }

  const handleDeleteGoal = (id: string) => {
    setGoals(goals.filter((goal) => goal.id !== id))
    setDailyEntries(dailyEntries.filter((entry) => entry.goalId !== id))
  }

  const toggleGoalCompletion = (goalId: string, notes?: string, customDate?: string) => {
    const targetDate = customDate || today
    const existingEntry = dailyEntries.find((entry) => entry.goalId === goalId && entry.date === targetDate)

    if (existingEntry) {
      setDailyEntries(
        dailyEntries.map((entry) =>
          entry.goalId === goalId && entry.date === targetDate
            ? { ...entry, completed: !entry.completed, notes }
            : entry,
        ),
      )
    } else {
      setDailyEntries([...dailyEntries, { goalId, date: targetDate, completed: true, notes }])
    }
  }

  const getTodayEntry = (goalId: string) => {
    return dailyEntries.find((entry) => entry.goalId === goalId && entry.date === today)
  }

  const getCompletionRate = (goalId: string, days = 7) => {
    const recentEntries = dailyEntries.filter((entry) => {
      const entryDate = new Date(entry.date)
      const daysAgo = new Date()
      daysAgo.setDate(daysAgo.getDate() - days)
      return entry.goalId === goalId && entryDate >= daysAgo && entry.completed
    })
    return Math.round((recentEntries.length / days) * 100)
  }

  const getCategoryColor = (category: string) => {
    return category === "habit" ? "bg-gray-200 text-gray-800" : "bg-gray-800 text-gray-100"
  }

  const getFrequencyIcon = (frequency: string) => {
    switch (frequency) {
      case "daily":
        return "📅"
      case "weekly":
        return "📊"
      case "monthly":
        return "🗓️"
      default:
        return "📅"
    }
  }

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const isDateCompleted = (goalId: string, date: string) => {
    return dailyEntries.some((entry) => entry.goalId === goalId && entry.date === date && entry.completed)
  }

  const formatDateForEntry = (year: number, month: number, day: number) => {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
  }

  const navigateCalendar = (direction: "prev" | "next") => {
    setCalendarDate((prev) => {
      const newDate = new Date(prev)
      if (direction === "prev") {
        newDate.setMonth(newDate.getMonth() - 1)
      } else {
        newDate.setMonth(newDate.getMonth() + 1)
      }
      return newDate
    })
  }

  const renderCalendar = (goalId: string) => {
    const year = calendarDate.getFullYear()
    const month = calendarDate.getMonth()
    const daysInMonth = getDaysInMonth(calendarDate)
    const firstDay = getFirstDayOfMonth(calendarDate)

    const days = []
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

    for (let i = 0; i < 7; i++) {
      days.push(
        <div key={`header-${i}`} className="text-center text-xs font-medium text-gray-400 p-2">
          {dayNames[i]}
        </div>,
      )
    }

    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="p-2"></div>)
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateString = formatDateForEntry(year, month, day)
      const isCompleted = isDateCompleted(goalId, dateString)
      const isToday = dateString === today
      const isPastDate = dateString < today

      days.push(
        <div
          key={day}
          className={`p-2 text-center text-sm rounded-lg cursor-pointer transition-colors ${
            isCompleted
              ? "bg-green-600 text-white"
              : isToday
                ? "bg-gray-600 text-white"
                : isPastDate
                  ? "bg-red-600 text-white hover:bg-red-500"
                  : "text-gray-300 hover:bg-gray-700"
          }`}
          onClick={() => {
            if (dateString <= today) {
              toggleGoalCompletion(goalId, undefined, dateString)
            }
          }}
        >
          {day}
        </div>,
      )
    }

    return days
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">365 Days</h1>
          <p className="text-lg text-gray-300">Build lasting habits and achieve your goals</p>
        </div>

        <div className="flex justify-center gap-4 mb-8">
          <Button
            variant={currentView === "goals" ? "default" : "outline"}
            onClick={() => setCurrentView("goals")}
            className={
              currentView === "goals"
                ? "bg-gray-700 hover:bg-gray-600 text-white"
                : "border-gray-600 text-gray-300 hover:bg-gray-800 bg-transparent"
            }
          >
            <Target className="w-4 h-4 mr-2" />
            Goals & Habits
          </Button>
          <Button
            variant={currentView === "tracker" ? "default" : "outline"}
            onClick={() => setCurrentView("tracker")}
            className={
              currentView === "tracker"
                ? "bg-gray-700 hover:bg-gray-600 text-white"
                : "border-gray-600 text-gray-300 hover:bg-gray-800 bg-transparent"
            }
          >
            <Calendar className="w-4 h-4 mr-2" />
            Daily Tracker
          </Button>
        </div>

        {currentView === "goals" ? (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold text-white">Your Goals & Habits</h2>
              <Button onClick={() => setShowAddForm(!showAddForm)} className="bg-gray-700 hover:bg-gray-600">
                <Plus className="w-4 h-4 mr-2" />
                Add New
              </Button>
            </div>

            {showAddForm && (
              <Card className="mb-6 border-gray-700 shadow-lg bg-gray-800">
                <CardHeader className="bg-gray-700">
                  <CardTitle className="text-white">Add New Goal or Habit</CardTitle>
                  <CardDescription className="text-gray-300">
                    Create something meaningful to work towards
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid gap-4">
                    <div>
                      <Label htmlFor="title" className="text-sm font-medium text-gray-300">
                        Title
                      </Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="e.g., Read for 30 minutes, Exercise daily"
                        className="mt-1 bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                      />
                    </div>

                    <div>
                      <Label htmlFor="description" className="text-sm font-medium text-gray-300">
                        Description
                      </Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Why is this important to you?"
                        className="mt-1 bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                        rows={3}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium text-gray-300">Type</Label>
                        <div className="flex gap-2 mt-2">
                          <Button
                            type="button"
                            variant={formData.category === "habit" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setFormData({ ...formData, category: "habit" })}
                            className="flex-1"
                          >
                            Habit
                          </Button>
                          <Button
                            type="button"
                            variant={formData.category === "goal" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setFormData({ ...formData, category: "goal" })}
                            className="flex-1"
                          >
                            Goal
                          </Button>
                        </div>
                      </div>

                      <div>
                        <Label className="text-sm font-medium text-gray-300">Frequency</Label>
                        <div className="flex gap-1 mt-2">
                          {["daily", "weekly", "monthly"].map((freq) => (
                            <Button
                              key={freq}
                              type="button"
                              variant={formData.frequency === freq ? "default" : "outline"}
                              size="sm"
                              onClick={() => setFormData({ ...formData, frequency: freq as any })}
                              className="flex-1 text-xs"
                            >
                              {freq}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-4">
                      <Button onClick={handleAddGoal} className="bg-gray-700 hover:bg-gray-600">
                        Add {formData.category}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setShowAddForm(false)}
                        className="border-gray-600 text-gray-300 hover:bg-gray-800"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-4">
              {goals.length === 0 ? (
                <Card className="text-center py-12 border-dashed border-2 border-gray-600 bg-gray-800">
                  <CardContent>
                    <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-300 mb-2">No goals or habits yet</h3>
                    <p className="text-gray-400 mb-4">Start building discipline by adding your first goal or habit</p>
                    <Button onClick={() => setShowAddForm(true)} className="bg-gray-700 hover:bg-gray-600">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Your First Goal
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                goals.map((goal) => (
                  <Card
                    key={goal.id}
                    className="hover:shadow-md transition-shadow border-l-4 border-l-gray-600 bg-gray-800"
                  >
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-white">{goal.title}</h3>
                            <Badge className={getCategoryColor(goal.category)}>{goal.category}</Badge>
                            <span className="text-sm text-gray-400">
                              {getFrequencyIcon(goal.frequency)} {goal.frequency}
                            </span>
                          </div>
                          {goal.description && <p className="text-gray-300 mb-3">{goal.description}</p>}
                          <p className="text-xs text-gray-500">Created {goal.createdAt.toLocaleDateString()}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteGoal(goal.id)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </>
        ) : (
          <>
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-2xl font-semibold text-white mb-2">Daily Tracker</h2>
                  <p className="text-gray-300">
                    Track your progress for{" "}
                    {new Date().toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={trackerView === "list" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTrackerView("list")}
                    className={
                      trackerView === "list"
                        ? "bg-gray-700 hover:bg-gray-600 text-white"
                        : "border-gray-600 text-gray-300 hover:bg-gray-800 bg-transparent"
                    }
                  >
                    List View
                  </Button>
                  <Button
                    variant={trackerView === "calendar" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTrackerView("calendar")}
                    className={
                      trackerView === "calendar"
                        ? "bg-gray-700 hover:bg-gray-600 text-white"
                        : "border-gray-600 text-gray-300 hover:bg-gray-800 bg-transparent"
                    }
                  >
                    Calendar View
                  </Button>
                </div>
              </div>
            </div>

            {goals.length === 0 ? (
              <Card className="text-center py-12 border-dashed border-2 border-gray-600 bg-gray-800">
                <CardContent>
                  <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-300 mb-2">No goals to track</h3>
                  <p className="text-gray-400 mb-4">Add some goals or habits first to start tracking your progress</p>
                  <Button onClick={() => setCurrentView("goals")} className="bg-gray-700 hover:bg-gray-600">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Goals
                  </Button>
                </CardContent>
              </Card>
            ) : trackerView === "list" ? (
              <div className="grid gap-4">
                {goals.map((goal) => {
                  const todayEntry = getTodayEntry(goal.id)
                  const isCompleted = todayEntry?.completed || false

                  return (
                    <Card
                      key={goal.id}
                      className={`hover:shadow-md transition-all border-l-4 ${
                        isCompleted ? "border-l-green-500 bg-green-900/20" : "border-l-gray-600 bg-gray-800"
                      }`}
                    >
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-semibold text-white">{goal.title}</h3>
                              <Badge className={getCategoryColor(goal.category)}>{goal.category}</Badge>
                              <span className="text-sm text-gray-400">
                                {getFrequencyIcon(goal.frequency)} {goal.frequency}
                              </span>
                            </div>
                            {goal.description && <p className="text-gray-300 text-sm mb-3">{goal.description}</p>}
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <Button
                            onClick={() => toggleGoalCompletion(goal.id)}
                            variant={isCompleted ? "default" : "outline"}
                            size="sm"
                            className={
                              isCompleted
                                ? "bg-gray-600 hover:bg-gray-500"
                                : "border-gray-500 text-gray-300 hover:bg-gray-700"
                            }
                          >
                            {isCompleted ? (
                              <>
                                <Check className="w-4 h-4 mr-2" />
                                Completed
                              </>
                            ) : (
                              <>
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Mark Complete
                              </>
                            )}
                          </Button>

                          {isCompleted && (
                            <Button
                              onClick={() => toggleGoalCompletion(goal.id)}
                              variant="ghost"
                              size="sm"
                              className="text-gray-400 hover:text-gray-300 hover:bg-gray-700"
                            >
                              <X className="w-4 h-4 mr-2" />
                              Undo
                            </Button>
                          )}

                          <Button
                            onClick={() => {
                              setSelectedGoalId(goal.id)
                              setTrackerView("calendar")
                            }}
                            variant="ghost"
                            size="sm"
                            className="text-gray-400 hover:text-gray-300 hover:bg-gray-700"
                          >
                            <Calendar className="w-4 h-4 mr-2" />
                            View Calendar
                          </Button>

                          <span className="text-xs text-gray-500 ml-auto">
                            {isCompleted
                              ? `Completed at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                              : "Not completed today"}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2 mb-6">
                  {goals.map((goal) => (
                    <Button
                      key={goal.id}
                      variant={selectedGoalId === goal.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedGoalId(goal.id)}
                      className={
                        selectedGoalId === goal.id
                          ? "bg-gray-700 hover:bg-gray-600 text-white"
                          : "border-gray-600 text-gray-300 hover:bg-gray-800 bg-transparent"
                      }
                    >
                      {goal.title}
                    </Button>
                  ))}
                </div>

                {selectedGoalId && (
                  <Card className="bg-gray-800 border-gray-700">
                    <CardHeader className="bg-gray-700">
                      <div className="flex justify-between items-center">
                        <div>
                          <CardTitle className="text-white">
                            {goals.find((g) => g.id === selectedGoalId)?.title}
                          </CardTitle>
                          <CardDescription className="text-gray-300">
                            {calendarDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                          </CardDescription>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigateCalendar("prev")}
                            className="text-gray-300 hover:text-white hover:bg-gray-600"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigateCalendar("next")}
                            className="text-gray-300 hover:text-white hover:bg-gray-600"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="grid grid-cols-7 gap-1">{renderCalendar(selectedGoalId)}</div>
                      <div className="mt-4 text-sm text-gray-400">
                        <p>• Green = Completed • Red = Incomplete • Gray = Today • Click to toggle completion</p>
                        <p>• You can only modify dates up to today</p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {!selectedGoalId && (
                  <Card className="text-center py-12 border-dashed border-2 border-gray-600 bg-gray-800">
                    <CardContent>
                      <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-300 mb-2">Select a goal to view calendar</h3>
                      <p className="text-gray-400">Choose a goal above to see your completion history</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
