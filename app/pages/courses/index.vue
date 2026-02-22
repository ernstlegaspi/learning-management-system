<script setup lang="ts">
import type { Course } from '~/types/lms'

const lmsStore = useLmsStore()
const route = useRoute()
const router = useRouter()

const searchTerm = ref('')
const selectedCategory = ref('All')
const selectedLevel = ref('All')
const selectedDuration = ref('All')
const selectedRating = ref('All')
const selectedPrice = ref('All')
const selectedSort = ref('Most Relevant')

const categoryOptions = computed(() => ['All', ...lmsStore.categories.map((category) => category.name)])
const levelOptions = ['All', 'Beginner', 'Intermediate', 'Advanced']
const durationOptions = ['All', 'Short (< 10h)', 'Medium (10-18h)', 'Long (18h+)']
const ratingOptions = ['All', '4.0+', '4.5+']
const priceOptions = ['All', 'Free', 'Under $100', '$100 and above']
const sortOptions = ['Most Relevant', 'Highest Rated', 'Lowest Price', 'Longest Duration']

watch(
  () => route.query,
  () => {
    searchTerm.value = typeof route.query.q === 'string' ? route.query.q : ''

    const routeCategory =
      typeof route.query.category === 'string' ? route.query.category : 'All'
    selectedCategory.value = categoryOptions.value.includes(routeCategory)
      ? routeCategory
      : 'All'
  },
  { immediate: true, deep: true }
)

function matchesSearch(course: Course): boolean {
  const cleanedTerm = searchTerm.value.trim().toLowerCase()
  if (!cleanedTerm) {
    return true
  }

  const instructorName =
    lmsStore.getInstructorById(course.instructorId)?.name.toLowerCase() ?? ''

  return (
    course.title.toLowerCase().includes(cleanedTerm) ||
    course.subtitle.toLowerCase().includes(cleanedTerm) ||
    course.description.toLowerCase().includes(cleanedTerm) ||
    course.category.toLowerCase().includes(cleanedTerm) ||
    instructorName.includes(cleanedTerm)
  )
}

function matchesDuration(course: Course): boolean {
  if (selectedDuration.value === 'Short (< 10h)') {
    return course.durationHours < 10
  }
  if (selectedDuration.value === 'Medium (10-18h)') {
    return course.durationHours >= 10 && course.durationHours <= 18
  }
  if (selectedDuration.value === 'Long (18h+)') {
    return course.durationHours > 18
  }

  return true
}

function matchesRating(course: Course): boolean {
  if (selectedRating.value === '4.0+') {
    return course.rating >= 4
  }
  if (selectedRating.value === '4.5+') {
    return course.rating >= 4.5
  }

  return true
}

function matchesPrice(course: Course): boolean {
  if (selectedPrice.value === 'Free') {
    return course.price === 0
  }
  if (selectedPrice.value === 'Under $100') {
    return course.price > 0 && course.price < 100
  }
  if (selectedPrice.value === '$100 and above') {
    return course.price >= 100
  }

  return true
}

const filteredCourses = computed(() => {
  const matchingCourses = lmsStore.courses.filter((course) => {
    if (!matchesSearch(course)) {
      return false
    }

    if (selectedCategory.value !== 'All' && course.category !== selectedCategory.value) {
      return false
    }

    if (selectedLevel.value !== 'All' && course.level !== selectedLevel.value) {
      return false
    }

    if (!matchesDuration(course) || !matchesRating(course) || !matchesPrice(course)) {
      return false
    }

    return true
  })

  if (selectedSort.value === 'Highest Rated') {
    return [...matchingCourses].sort(
      (firstCourse, secondCourse) => secondCourse.rating - firstCourse.rating
    )
  }
  if (selectedSort.value === 'Lowest Price') {
    return [...matchingCourses].sort(
      (firstCourse, secondCourse) => firstCourse.price - secondCourse.price
    )
  }
  if (selectedSort.value === 'Longest Duration') {
    return [...matchingCourses].sort(
      (firstCourse, secondCourse) =>
        secondCourse.durationHours - firstCourse.durationHours
    )
  }

  return matchingCourses
})

function applySearchToRoute() {
  const query: Record<string, string> = {}
  const cleanedTerm = searchTerm.value.trim()

  if (cleanedTerm) {
    query.q = cleanedTerm
    lmsStore.addRecentSearch(cleanedTerm)
  }

  if (selectedCategory.value !== 'All') {
    query.category = selectedCategory.value
  }

  router.replace({ path: '/courses', query })
}

function resetFilters() {
  selectedCategory.value = 'All'
  selectedLevel.value = 'All'
  selectedDuration.value = 'All'
  selectedRating.value = 'All'
  selectedPrice.value = 'All'
  selectedSort.value = 'Most Relevant'
}

function applyRecentSearch(term: string) {
  searchTerm.value = term
  applySearchToRoute()
}
</script>

<template>
  <div class="space-y-6">
    <header class="space-y-3">
      <p class="text-sm font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300">
        Course Listing
      </p>
      <h1 class="font-display text-3xl font-bold text-slate-900 dark:text-white">
        Browse Courses
      </h1>
      <p class="text-sm text-slate-600 dark:text-slate-300">
        Filter by level, duration, rating, and price. Search terms are stored locally for quick repeat lookups.
      </p>
    </header>

    <div class="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
      <aside class="card-surface h-fit space-y-4">
        <div class="space-y-2">
          <label class="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Search
          </label>
          <form class="flex gap-2" @submit.prevent="applySearchToRoute">
            <input
              v-model="searchTerm"
              type="search"
              class="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-brand-800"
              placeholder="e.g. nuxt, data, design"
            />
            <button class="btn-primary h-10 px-3">Go</button>
          </form>
        </div>

        <div class="space-y-3">
          <label class="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Category
          </label>
          <select
            v-model="selectedCategory"
            class="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-brand-800"
          >
            <option v-for="option in categoryOptions" :key="option" :value="option">
              {{ option }}
            </option>
          </select>
        </div>

        <div class="space-y-3">
          <label class="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Level
          </label>
          <select
            v-model="selectedLevel"
            class="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-brand-800"
          >
            <option v-for="option in levelOptions" :key="option" :value="option">
              {{ option }}
            </option>
          </select>
        </div>

        <div class="space-y-3">
          <label class="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Duration
          </label>
          <select
            v-model="selectedDuration"
            class="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-brand-800"
          >
            <option v-for="option in durationOptions" :key="option" :value="option">
              {{ option }}
            </option>
          </select>
        </div>

        <div class="space-y-3">
          <label class="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Rating
          </label>
          <select
            v-model="selectedRating"
            class="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-brand-800"
          >
            <option v-for="option in ratingOptions" :key="option" :value="option">
              {{ option }}
            </option>
          </select>
        </div>

        <div class="space-y-3">
          <label class="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Price
          </label>
          <select
            v-model="selectedPrice"
            class="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-brand-800"
          >
            <option v-for="option in priceOptions" :key="option" :value="option">
              {{ option }}
            </option>
          </select>
        </div>

        <div class="space-y-3">
          <label class="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Sort
          </label>
          <select
            v-model="selectedSort"
            class="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-brand-800"
          >
            <option v-for="option in sortOptions" :key="option" :value="option">
              {{ option }}
            </option>
          </select>
        </div>

        <div class="flex items-center gap-2 pt-2">
          <button class="btn-primary flex-1" @click="applySearchToRoute">
            Apply
          </button>
          <button class="btn-secondary" @click="resetFilters">
            Reset
          </button>
        </div>
      </aside>

      <section class="space-y-4">
        <div class="card-surface flex flex-wrap items-center justify-between gap-3">
          <p class="text-sm text-slate-600 dark:text-slate-300">
            {{ filteredCourses.length }} course(s) found
          </p>
          <div
            v-if="lmsStore.recentSearches.length"
            class="flex flex-wrap items-center gap-2 text-xs"
          >
            <span class="text-slate-500 dark:text-slate-400">Recent:</span>
            <button
              v-for="term in lmsStore.recentSearches"
              :key="term"
              class="rounded-full border border-slate-300 px-3 py-1 font-semibold text-slate-600 transition hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500"
              @click="applyRecentSearch(term)"
            >
              {{ term }}
            </button>
          </div>
        </div>

        <div v-if="filteredCourses.length" class="grid gap-5 md:grid-cols-2">
          <CourseCard
            v-for="course in filteredCourses"
            :key="course.id"
            :course="course"
          />
        </div>

        <article v-else class="card-surface text-center">
          <h2 class="font-display text-xl font-semibold text-slate-900 dark:text-white">
            No courses match these filters.
          </h2>
          <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Adjust filters or clear search input to broaden results.
          </p>
        </article>
      </section>
    </div>
  </div>
</template>
