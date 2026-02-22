<script setup lang="ts">
import type { Course } from '~/types/lms'

const lmsStore = useLmsStore()

const enrolledCourses = computed(() => lmsStore.enrolledCourses)

const completedCourseCount = computed(() => {
  return enrolledCourses.value.filter((course) => lmsStore.getCourseProgress(course.id) === 100)
    .length
})

const averageProgress = computed(() => {
  if (enrolledCourses.value.length === 0) {
    return 0
  }

  const totalProgress = enrolledCourses.value.reduce((sum, course) => {
    return sum + lmsStore.getCourseProgress(course.id)
  }, 0)

  return Math.round(totalProgress / enrolledCourses.value.length)
})

function continuePath(course: Course): string {
  const lesson =
    lmsStore.getNextUncompletedLesson(course.id) ?? lmsStore.getFirstLesson(course.id)
  if (!lesson) {
    return `/courses/${course.slug}`
  }

  return `/learn/${course.slug}/${lesson.id}`
}
</script>

<template>
  <div class="space-y-6">
    <header class="space-y-3">
      <p class="text-sm font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300">
        Dashboard
      </p>
      <h1 class="font-display text-3xl font-bold text-slate-900 dark:text-white">
        My Learning
      </h1>
      <p class="text-sm text-slate-600 dark:text-slate-300">
        Continue enrolled courses, review completion status, and keep progress synced in local storage.
      </p>
    </header>

    <section class="grid gap-4 md:grid-cols-3">
      <article class="card-surface p-4">
        <p class="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Enrolled Courses</p>
        <p class="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
          {{ enrolledCourses.length }}
        </p>
      </article>
      <article class="card-surface p-4">
        <p class="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Completed Courses</p>
        <p class="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
          {{ completedCourseCount }}
        </p>
      </article>
      <article class="card-surface p-4">
        <p class="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Average Progress</p>
        <p class="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
          {{ averageProgress }}%
        </p>
      </article>
    </section>

    <section v-if="enrolledCourses.length" class="space-y-5">
      <h2 class="font-display text-2xl font-bold text-slate-900 dark:text-white">
        Continue Learning
      </h2>

      <div class="space-y-4">
        <article
          v-for="course in enrolledCourses"
          :key="course.id"
          class="card-surface"
        >
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div class="max-w-2xl space-y-2">
              <p class="pill">{{ course.category }}</p>
              <h3 class="font-display text-xl font-semibold text-slate-900 dark:text-white">
                {{ course.title }}
              </h3>
              <p class="text-sm text-slate-600 dark:text-slate-300">
                {{ course.subtitle }}
              </p>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                {{ lmsStore.getCompletedLessonCount(course.id) }} of
                {{ lmsStore.getLessonsByCourseId(course.id).length }} lessons complete
              </p>
            </div>

            <NuxtLink class="btn-primary" :to="continuePath(course)">
              Continue
            </NuxtLink>
          </div>

          <div class="mt-4">
            <ProgressBar :value="lmsStore.getCourseProgress(course.id)" />
          </div>
        </article>
      </div>
    </section>

    <article v-else class="card-surface text-center">
      <h2 class="font-display text-2xl font-bold text-slate-900 dark:text-white">
        No enrolled courses yet.
      </h2>
      <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Browse the catalog and enroll in a course to start tracking progress.
      </p>
      <NuxtLink class="btn-primary mt-4" to="/courses">
        Explore Courses
      </NuxtLink>
    </article>
  </div>
</template>
