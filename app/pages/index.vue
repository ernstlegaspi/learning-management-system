<script setup lang="ts">
const lmsStore = useLmsStore()
const router = useRouter()

const heroSearch = ref('')

const featuredCourses = computed(() => lmsStore.featuredCourses.slice(0, 4))
const categories = computed(() => lmsStore.categoriesWithCounts)
const topRatedCourses = computed(() => {
  return [...lmsStore.courses]
    .sort((firstCourse, secondCourse) => secondCourse.rating - firstCourse.rating)
    .slice(0, 3)
})

function runHeroSearch() {
  const cleaned = heroSearch.value.trim()
  if (cleaned) {
    lmsStore.addRecentSearch(cleaned)
    router.push({ path: '/courses', query: { q: cleaned } })
    return
  }

  router.push('/courses')
}

function applyRecentSearch(term: string) {
  heroSearch.value = term
  runHeroSearch()
}
</script>

<template>
  <div class="space-y-10">
    <section class="card-surface overflow-hidden p-0">
      <div class="grid gap-8 bg-slate-900 p-8 text-white md:grid-cols-[1.15fr_0.85fr] md:p-10">
        <div class="space-y-5">
          <h1 class="font-display text-4xl font-bold leading-tight md:text-5xl">
            Learn new skills with a focused online course workspace.
          </h1>
          <p class="max-w-2xl text-sm text-slate-200 md:text-base">
            Browse curated courses, track lesson completion, and continue where you left off.
            All data is static JSON plus local browser storage.
          </p>

          <form class="flex flex-col gap-3 sm:flex-row" @submit.prevent="runHeroSearch">
            <input
              v-model="heroSearch"
              type="search"
              placeholder="Search by topic, role, or instructor"
              class="h-12 w-full rounded-xl border border-white/20 bg-white/10 px-4 text-sm text-white placeholder:text-slate-300 outline-none transition focus:border-white/50 focus:ring-2 focus:ring-white/40"
            />
            <button class="h-12 rounded-xl bg-white px-5 text-sm font-semibold text-slate-900 transition hover:bg-slate-200">
              Search courses
            </button>
          </form>

          <div v-if="lmsStore.recentSearches.length" class="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span class="text-slate-300">Recent:</span>
            <button
              v-for="term in lmsStore.recentSearches"
              :key="term"
              class="rounded-full bg-white/10 px-3 py-1 transition hover:bg-white/20"
              @click="applyRecentSearch(term)"
            >
              {{ term }}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3 self-end">
          <div class="rounded-xl border border-white/15 bg-white/10 p-4">
            <p class="text-xs uppercase tracking-wide text-slate-300">Courses</p>
            <p class="mt-2 text-2xl font-bold">{{ lmsStore.courses.length }}</p>
          </div>
          <div class="rounded-xl border border-white/15 bg-white/10 p-4">
            <p class="text-xs uppercase tracking-wide text-slate-300">Categories</p>
            <p class="mt-2 text-2xl font-bold">{{ categories.length }}</p>
          </div>
          <div class="rounded-xl border border-white/15 bg-white/10 p-4">
            <p class="text-xs uppercase tracking-wide text-slate-300">Instructors</p>
            <p class="mt-2 text-2xl font-bold">{{ lmsStore.instructors.length }}</p>
          </div>
          <div class="rounded-xl border border-white/15 bg-white/10 p-4">
            <p class="text-xs uppercase tracking-wide text-slate-300">Free Courses</p>
            <p class="mt-2 text-2xl font-bold">
              {{ lmsStore.courses.filter((course) => course.price === 0).length }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Categories
        </h2>
        <NuxtLink class="btn-secondary" to="/courses">
          View all courses
        </NuxtLink>
      </div>

      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <NuxtLink
          v-for="category in categories"
          :key="category.id"
          class="card-surface p-4 transition hover:-translate-y-0.5"
          :to="{ path: '/courses', query: { category: category.name } }"
        >
          <p class="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {{ category.count }} courses
          </p>
          <h3 class="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">
            {{ category.name }}
          </h3>
          <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {{ category.description }}
          </p>
        </NuxtLink>
      </div>
    </section>

    <section class="space-y-4">
      <h2 class="font-display text-2xl font-bold text-slate-900 dark:text-white">
        Featured Courses
      </h2>

      <div class="grid gap-5 lg:grid-cols-2">
        <CourseCard
          v-for="course in featuredCourses"
          :key="course.id"
          :course="course"
        />
      </div>
    </section>

    <section class="space-y-4">
      <h2 class="font-display text-2xl font-bold text-slate-900 dark:text-white">
        Highest Rated
      </h2>

      <div class="grid gap-4 md:grid-cols-3">
        <article
          v-for="course in topRatedCourses"
          :key="course.id"
          class="card-surface p-4"
        >
          <p class="pill">{{ course.level }}</p>
          <h3 class="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-white">
            {{ course.title }}
          </h3>
          <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {{ course.rating }} rating across {{ course.reviewsCount }} reviews.
          </p>
          <NuxtLink class="mt-4 inline-flex text-sm font-semibold text-brand-700 dark:text-brand-300" :to="`/courses/${course.slug}`">
            Open course details
          </NuxtLink>
        </article>
      </div>
    </section>
  </div>
</template>
