import categoriesData from '~/data/categories.json'
import coursesData from '~/data/courses.json'
import instructorsData from '~/data/instructors.json'
import lessonsData from '~/data/lessons.json'
import reviewsData from '~/data/reviews.json'
import type { Category, Course, Instructor, Lesson, Review } from '~/types/lms'

const STORAGE_KEYS = {
  enrolledCourseIds: 'lms_enrolled_courses',
  wishlistCourseIds: 'lms_wishlist_courses',
  lessonProgress: 'lms_lesson_progress',
  recentSearches: 'lms_recent_searches',
  darkMode: 'lms_dark_mode',
  lessonNotes: 'lms_lesson_notes'
} as const

const MAX_RECENT_SEARCHES = 6

type LessonProgressMap = Record<string, string[]>
type LessonNotesMap = Record<string, string>

function parseStringArray(rawValue: string | null): string[] {
  if (!rawValue) {
    return []
  }

  try {
    const parsed = JSON.parse(rawValue)
    return Array.isArray(parsed)
      ? parsed.filter((entry) => typeof entry === 'string')
      : []
  } catch {
    return []
  }
}

function parseProgressMap(rawValue: string | null): LessonProgressMap {
  if (!rawValue) {
    return {}
  }

  try {
    const parsed = JSON.parse(rawValue)
    if (!parsed || typeof parsed !== 'object') {
      return {}
    }

    return Object.fromEntries(
      Object.entries(parsed)
        .filter(([key]) => typeof key === 'string')
        .map(([key, value]) => [
          key,
          Array.isArray(value)
            ? value.filter((entry) => typeof entry === 'string')
            : []
        ])
    )
  } catch {
    return {}
  }
}

function parseNotesMap(rawValue: string | null): LessonNotesMap {
  if (!rawValue) {
    return {}
  }

  try {
    const parsed = JSON.parse(rawValue)
    if (!parsed || typeof parsed !== 'object') {
      return {}
    }

    return Object.fromEntries(
      Object.entries(parsed)
        .filter(([key]) => typeof key === 'string')
        .map(([key, value]) => [key, typeof value === 'string' ? value : ''])
    )
  } catch {
    return {}
  }
}

export const useLmsStore = defineStore('lms', () => {
  const categories = categoriesData as Category[]
  const courses = coursesData as Course[]
  const instructors = instructorsData as Instructor[]
  const lessons = lessonsData as Lesson[]
  const reviews = reviewsData as Review[]

  const enrolledCourseIds = ref<string[]>([])
  const wishlistCourseIds = ref<string[]>([])
  const lessonProgress = ref<LessonProgressMap>({})
  const recentSearches = ref<string[]>([])
  const darkMode = ref(false)
  const lessonNotes = ref<LessonNotesMap>({})
  const isHydrated = ref(false)

  function applyDarkModeClass() {
    if (!process.client) {
      return
    }

    document.documentElement.classList.toggle('dark', darkMode.value)
  }

  function loadPersistedState() {
    if (!process.client || isHydrated.value) {
      return
    }

    enrolledCourseIds.value = parseStringArray(
      localStorage.getItem(STORAGE_KEYS.enrolledCourseIds)
    )
    wishlistCourseIds.value = parseStringArray(
      localStorage.getItem(STORAGE_KEYS.wishlistCourseIds)
    )
    lessonProgress.value = parseProgressMap(
      localStorage.getItem(STORAGE_KEYS.lessonProgress)
    )
    recentSearches.value = parseStringArray(
      localStorage.getItem(STORAGE_KEYS.recentSearches)
    )
    darkMode.value = localStorage.getItem(STORAGE_KEYS.darkMode) === 'true'
    lessonNotes.value = parseNotesMap(
      localStorage.getItem(STORAGE_KEYS.lessonNotes)
    )

    isHydrated.value = true
    applyDarkModeClass()
  }

  function persistState() {
    if (!process.client || !isHydrated.value) {
      return
    }

    localStorage.setItem(
      STORAGE_KEYS.enrolledCourseIds,
      JSON.stringify(enrolledCourseIds.value)
    )
    localStorage.setItem(
      STORAGE_KEYS.wishlistCourseIds,
      JSON.stringify(wishlistCourseIds.value)
    )
    localStorage.setItem(
      STORAGE_KEYS.lessonProgress,
      JSON.stringify(lessonProgress.value)
    )
    localStorage.setItem(
      STORAGE_KEYS.recentSearches,
      JSON.stringify(recentSearches.value)
    )
    localStorage.setItem(STORAGE_KEYS.darkMode, String(darkMode.value))
    localStorage.setItem(STORAGE_KEYS.lessonNotes, JSON.stringify(lessonNotes.value))
  }

  watch(
    [
      enrolledCourseIds,
      wishlistCourseIds,
      lessonProgress,
      recentSearches,
      darkMode,
      lessonNotes
    ],
    () => {
      persistState()
    },
    { deep: true }
  )

  function getCourseBySlug(slug: string): Course | null {
    return courses.find((course) => course.slug === slug) ?? null
  }

  function getCourseById(courseId: string): Course | null {
    return courses.find((course) => course.id === courseId) ?? null
  }

  function getLessonsByCourseId(courseId: string): Lesson[] {
    return lessons
      .filter((lesson) => lesson.courseId === courseId)
      .sort((firstLesson, secondLesson) => firstLesson.order - secondLesson.order)
  }

  function getReviewsByCourseId(courseId: string): Review[] {
    return reviews.filter((review) => review.courseId === courseId)
  }

  function getInstructorById(instructorId: string): Instructor | null {
    return instructors.find((instructor) => instructor.id === instructorId) ?? null
  }

  function isEnrolled(courseId: string): boolean {
    return enrolledCourseIds.value.includes(courseId)
  }

  function enrollInCourse(courseId: string) {
    if (isEnrolled(courseId)) {
      return
    }

    enrolledCourseIds.value = [...enrolledCourseIds.value, courseId]
  }

  function isWishlisted(courseId: string): boolean {
    return wishlistCourseIds.value.includes(courseId)
  }

  function toggleWishlist(courseId: string) {
    if (isWishlisted(courseId)) {
      wishlistCourseIds.value = wishlistCourseIds.value.filter(
        (savedId) => savedId !== courseId
      )
      return
    }

    wishlistCourseIds.value = [...wishlistCourseIds.value, courseId]
  }

  function markLessonComplete(
    courseId: string,
    lessonId: string,
    completed = true
  ) {
    const completedLessonIds = lessonProgress.value[courseId] ?? []

    if (completed) {
      if (completedLessonIds.includes(lessonId)) {
        return
      }

      lessonProgress.value = {
        ...lessonProgress.value,
        [courseId]: [...completedLessonIds, lessonId]
      }
      enrollInCourse(courseId)
      return
    }

    lessonProgress.value = {
      ...lessonProgress.value,
      [courseId]: completedLessonIds.filter(
        (completedLessonId) => completedLessonId !== lessonId
      )
    }
  }

  function isLessonComplete(courseId: string, lessonId: string): boolean {
    return (lessonProgress.value[courseId] ?? []).includes(lessonId)
  }

  function getCompletedLessonCount(courseId: string): number {
    return lessonProgress.value[courseId]?.length ?? 0
  }

  function getCourseProgress(courseId: string): number {
    const courseLessons = getLessonsByCourseId(courseId)
    if (courseLessons.length === 0) {
      return 0
    }

    const completedCount = courseLessons.filter((lesson) =>
      isLessonComplete(courseId, lesson.id)
    ).length

    return Math.round((completedCount / courseLessons.length) * 100)
  }

  function getFirstLesson(courseId: string): Lesson | null {
    return getLessonsByCourseId(courseId)[0] ?? null
  }

  function getNextLesson(courseId: string, currentLessonId: string): Lesson | null {
    const courseLessons = getLessonsByCourseId(courseId)
    const currentIndex = courseLessons.findIndex(
      (lesson) => lesson.id === currentLessonId
    )
    if (currentIndex === -1 || currentIndex === courseLessons.length - 1) {
      return null
    }

    return courseLessons[currentIndex + 1] ?? null
  }

  function getNextUncompletedLesson(courseId: string): Lesson | null {
    return (
      getLessonsByCourseId(courseId).find(
        (lesson) => !isLessonComplete(courseId, lesson.id)
      ) ?? null
    )
  }

  function addRecentSearch(term: string) {
    const cleanedTerm = term.trim()
    if (!cleanedTerm) {
      return
    }

    recentSearches.value = [
      cleanedTerm,
      ...recentSearches.value.filter(
        (searchTerm) => searchTerm.toLowerCase() !== cleanedTerm.toLowerCase()
      )
    ].slice(0, MAX_RECENT_SEARCHES)
  }

  function clearRecentSearches() {
    recentSearches.value = []
  }

  function setLessonNote(lessonId: string, note: string) {
    lessonNotes.value = {
      ...lessonNotes.value,
      [lessonId]: note
    }
  }

  function getLessonNote(lessonId: string): string {
    return lessonNotes.value[lessonId] ?? ''
  }

  function setDarkMode(enabled: boolean) {
    darkMode.value = enabled
    applyDarkModeClass()
  }

  function toggleDarkMode() {
    setDarkMode(!darkMode.value)
  }

  const featuredCourses = computed(() =>
    courses.filter((course) => course.featured)
  )

  const enrolledCourses = computed(() =>
    courses.filter((course) => enrolledCourseIds.value.includes(course.id))
  )

  const wishlistedCourses = computed(() =>
    courses.filter((course) => wishlistCourseIds.value.includes(course.id))
  )

  const categoriesWithCounts = computed(() =>
    categories.map((category) => ({
      ...category,
      count: courses.filter((course) => course.category === category.name).length
    }))
  )

  return {
    categories,
    courses,
    instructors,
    lessons,
    reviews,
    enrolledCourseIds,
    wishlistCourseIds,
    lessonProgress,
    recentSearches,
    darkMode,
    lessonNotes,
    featuredCourses,
    enrolledCourses,
    wishlistedCourses,
    categoriesWithCounts,
    loadPersistedState,
    getCourseBySlug,
    getCourseById,
    getLessonsByCourseId,
    getReviewsByCourseId,
    getInstructorById,
    isEnrolled,
    enrollInCourse,
    isWishlisted,
    toggleWishlist,
    markLessonComplete,
    isLessonComplete,
    getCompletedLessonCount,
    getCourseProgress,
    getFirstLesson,
    getNextLesson,
    getNextUncompletedLesson,
    addRecentSearch,
    clearRecentSearches,
    setLessonNote,
    getLessonNote,
    setDarkMode,
    toggleDarkMode
  }
})
