<script setup lang="ts">
const route = useRoute()
const lmsStore = useLmsStore()

const courseSlug = computed(() => String(route.params.slug))
const selectedCourse = computed(() => lmsStore.getCourseBySlug(courseSlug.value))

watchEffect(() => {
  if (!selectedCourse.value) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Course not found'
    })
  }
})

const courseLessons = computed(() => {
  if (!selectedCourse.value) {
    return []
  }

  return lmsStore.getLessonsByCourseId(selectedCourse.value.id)
})

const courseInstructor = computed(() => {
  if (!selectedCourse.value) {
    return null
  }

  return lmsStore.getInstructorById(selectedCourse.value.instructorId)
})

const courseReviews = computed(() => {
  if (!selectedCourse.value) {
    return []
  }

  return lmsStore.getReviewsByCourseId(selectedCourse.value.id)
})

const nextLesson = computed(() => {
  if (!selectedCourse.value) {
    return null
  }

  return (
    lmsStore.getNextUncompletedLesson(selectedCourse.value.id) ??
    lmsStore.getFirstLesson(selectedCourse.value.id)
  )
})

const progress = computed(() => {
  if (!selectedCourse.value) {
    return 0
  }

  return lmsStore.getCourseProgress(selectedCourse.value.id)
})

const instructorInitials = computed(() => {
  if (!courseInstructor.value) {
    return 'NA'
  }

  return courseInstructor.value.name
    .split(' ')
    .slice(0, 2)
    .map((namePart) => namePart[0]?.toUpperCase() ?? '')
    .join('')
})

function enrollInCourse() {
  if (!selectedCourse.value) {
    return
  }

  lmsStore.enrollInCourse(selectedCourse.value.id)
}

function startLearning() {
  if (!selectedCourse.value || !nextLesson.value) {
    return
  }

  lmsStore.enrollInCourse(selectedCourse.value.id)
  navigateTo(`/learn/${selectedCourse.value.slug}/${nextLesson.value.id}`)
}

function openLesson(lessonId: string) {
  if (!selectedCourse.value) {
    return
  }

  navigateTo(`/learn/${selectedCourse.value.slug}/${lessonId}`)
}
</script>

<template>
  <div v-if="selectedCourse" class="space-y-8">
    <section class="card-surface overflow-hidden p-0">
      <div class="grid gap-8 bg-gradient-to-br from-slate-900 via-slate-800 to-brand-900 p-8 text-white lg:grid-cols-[1.3fr_0.7fr]">
        <div class="space-y-5">
          <p class="pill bg-white/15 text-white">
            {{ selectedCourse.category }}
          </p>
          <h1 class="font-display text-4xl font-bold leading-tight">
            {{ selectedCourse.title }}
          </h1>
          <p class="text-sm text-slate-200 md:text-base">
            {{ selectedCourse.description }}
          </p>

          <div class="grid gap-3 text-sm text-slate-200 sm:grid-cols-2">
            <p><span class="font-semibold text-white">Level:</span> {{ selectedCourse.level }}</p>
            <p><span class="font-semibold text-white">Duration:</span> {{ selectedCourse.durationHours }} hours</p>
            <p><span class="font-semibold text-white">Rating:</span> {{ selectedCourse.rating }}</p>
            <p><span class="font-semibold text-white">Reviews:</span> {{ selectedCourse.reviewsCount }}</p>
          </div>
        </div>

        <div class="space-y-4 rounded-2xl border border-white/15 bg-white/10 p-5">
          <p class="text-xs uppercase tracking-wide text-slate-300">Enrollment</p>
          <p class="text-3xl font-bold">
            {{ selectedCourse.price === 0 ? 'Free' : `$${selectedCourse.price}` }}
          </p>

          <ProgressBar
            v-if="lmsStore.isEnrolled(selectedCourse.id)"
            :value="progress"
            label="Your progress"
          />

          <div class="grid gap-2">
            <button class="btn-primary w-full" @click="startLearning">
              {{ lmsStore.isEnrolled(selectedCourse.id) ? 'Continue Learning' : 'Start Course' }}
            </button>
            <button class="btn-secondary w-full" @click="enrollInCourse">
              Enroll Only
            </button>
            <button class="btn-secondary w-full" @click="lmsStore.toggleWishlist(selectedCourse.id)">
              {{ lmsStore.isWishlisted(selectedCourse.id) ? 'Remove from Wishlist' : 'Save to Wishlist' }}
            </button>
          </div>
        </div>
      </div>
    </section>

    <div class="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <section class="card-surface space-y-5">
        <h2 class="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Curriculum
        </h2>
        <ul class="space-y-3">
          <li
            v-for="lesson in courseLessons"
            :key="lesson.id"
            class="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/60"
          >
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div class="space-y-1">
                <p class="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Lesson {{ lesson.order }}
                </p>
                <h3 class="text-sm font-semibold text-slate-900 dark:text-white">
                  {{ lesson.title }}
                </h3>
                <p class="text-sm text-slate-600 dark:text-slate-300">
                  {{ lesson.summary }}
                </p>
              </div>
              <div class="flex items-center gap-2">
                <span class="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {{ lesson.durationMinutes }} min
                </span>
                <button class="btn-secondary px-3 py-1.5 text-xs" @click="openLesson(lesson.id)">
                  Open
                </button>
              </div>
            </div>
          </li>
        </ul>
      </section>

      <aside class="space-y-6">
        <section class="card-surface">
          <h2 class="font-display text-xl font-bold text-slate-900 dark:text-white">
            Instructor
          </h2>
          <div v-if="courseInstructor" class="mt-4 space-y-3">
            <div class="flex items-center gap-3">
              <div class="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 font-display font-bold text-brand-800 dark:bg-brand-900/40 dark:text-brand-200">
                {{ instructorInitials }}
              </div>
              <div>
                <p class="font-semibold text-slate-900 dark:text-white">
                  {{ courseInstructor.name }}
                </p>
                <p class="text-xs text-slate-500 dark:text-slate-400">
                  {{ courseInstructor.title }}
                </p>
              </div>
            </div>
            <p class="text-sm text-slate-600 dark:text-slate-300">
              {{ courseInstructor.bio }}
            </p>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              {{ courseInstructor.rating }} instructor rating · {{ courseInstructor.totalStudents }} students
            </p>
          </div>
        </section>

        <section class="card-surface">
          <h2 class="font-display text-xl font-bold text-slate-900 dark:text-white">
            Learner Reviews
          </h2>
          <ul class="mt-4 space-y-3">
            <li
              v-for="review in courseReviews"
              :key="review.id"
              class="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <p class="font-semibold text-slate-700 dark:text-slate-200">
                  {{ review.learnerName }}
                </p>
                <p>{{ review.rating }} rating</p>
              </div>
              <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {{ review.comment }}
              </p>
              <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {{ review.createdAt }}
              </p>
            </li>
          </ul>
        </section>
      </aside>
    </div>
  </div>
</template>
