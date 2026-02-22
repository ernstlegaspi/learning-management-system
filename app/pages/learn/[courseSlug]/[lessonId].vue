<script setup lang="ts">
const route = useRoute()
const lmsStore = useLmsStore()

const activeTab = ref<'notes' | 'resources'>('notes')

const courseSlug = computed(() => String(route.params.courseSlug))
const lessonId = computed(() => String(route.params.lessonId))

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

const currentLesson = computed(() => {
  return courseLessons.value.find((lesson) => lesson.id === lessonId.value) ?? null
})

watchEffect(() => {
  if (!currentLesson.value) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Lesson not found'
    })
  }
})

const currentIndex = computed(() => {
  return courseLessons.value.findIndex((lesson) => lesson.id === lessonId.value)
})

const previousLesson = computed(() => {
  if (currentIndex.value <= 0) {
    return null
  }

  return courseLessons.value[currentIndex.value - 1] ?? null
})

const nextLesson = computed(() => {
  if (currentIndex.value < 0 || currentIndex.value >= courseLessons.value.length - 1) {
    return null
  }

  return courseLessons.value[currentIndex.value + 1] ?? null
})

const completionState = computed({
  get(): boolean {
    if (!selectedCourse.value) {
      return false
    }

    return lmsStore.isLessonComplete(selectedCourse.value.id, lessonId.value)
  },
  set(nextValue: boolean) {
    if (!selectedCourse.value) {
      return
    }

    lmsStore.markLessonComplete(selectedCourse.value.id, lessonId.value, nextValue)
  }
})

const noteContent = computed({
  get(): string {
    return lmsStore.getLessonNote(lessonId.value)
  },
  set(nextValue: string) {
    lmsStore.setLessonNote(lessonId.value, nextValue)
  }
})

const courseProgress = computed(() => {
  if (!selectedCourse.value) {
    return 0
  }

  return lmsStore.getCourseProgress(selectedCourse.value.id)
})

onMounted(() => {
  if (!selectedCourse.value) {
    return
  }

  lmsStore.enrollInCourse(selectedCourse.value.id)
})

function openLesson(targetLessonId: string) {
  if (!selectedCourse.value) {
    return
  }

  navigateTo(`/learn/${selectedCourse.value.slug}/${targetLessonId}`)
}

function toggleLessonStatus(targetLessonId: string) {
  if (!selectedCourse.value) {
    return
  }

  const nextState = !lmsStore.isLessonComplete(selectedCourse.value.id, targetLessonId)
  lmsStore.markLessonComplete(selectedCourse.value.id, targetLessonId, nextState)
}
</script>

<template>
  <div v-if="selectedCourse && currentLesson" class="space-y-6">
    <header class="card-surface space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300">
            Lesson Player
          </p>
          <h1 class="font-display text-3xl font-bold text-slate-900 dark:text-white">
            {{ currentLesson.title }}
          </h1>
          <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {{ selectedCourse.title }} · Lesson {{ currentLesson.order }} of {{ courseLessons.length }}
          </p>
        </div>

        <div class="w-full max-w-xs">
          <ProgressBar :value="courseProgress" label="Course progress" />
        </div>
      </div>
    </header>

    <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
      <section class="space-y-6">
        <article class="card-surface p-0 overflow-hidden">
          <div class="aspect-video bg-gradient-to-br from-slate-900 via-brand-900 to-slate-800 p-6 text-white">
            <div class="flex h-full flex-col justify-between">
              <p class="text-xs uppercase tracking-wide text-slate-300">Video placeholder</p>
              <div class="space-y-2">
                <h2 class="font-display text-2xl font-bold">{{ currentLesson.title }}</h2>
                <p class="max-w-xl text-sm text-slate-200">
                  {{ currentLesson.summary }}
                </p>
                <p class="text-xs text-slate-300">
                  Runtime: {{ currentLesson.durationMinutes }} minutes
                </p>
              </div>
              <div class="text-xs text-slate-300">
                Replace this block with your preferred media player component.
              </div>
            </div>
          </div>
        </article>

        <article class="card-surface space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="inline-flex rounded-xl border border-slate-300 p-1 dark:border-slate-700">
              <button
                class="rounded-lg px-3 py-1.5 text-sm font-semibold transition"
                :class="activeTab === 'notes'
                  ? 'bg-slate-900 text-white dark:bg-brand-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300'"
                @click="activeTab = 'notes'"
              >
                Notes
              </button>
              <button
                class="rounded-lg px-3 py-1.5 text-sm font-semibold transition"
                :class="activeTab === 'resources'
                  ? 'bg-slate-900 text-white dark:bg-brand-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300'"
                @click="activeTab = 'resources'"
              >
                Resources
              </button>
            </div>

            <label class="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
              <input
                v-model="completionState"
                type="checkbox"
                class="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-900"
              />
              Mark lesson complete
            </label>
          </div>

          <div v-if="activeTab === 'notes'" class="space-y-2">
            <label class="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Personal Notes
            </label>
            <textarea
              v-model="noteContent"
              rows="8"
              class="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-brand-800"
              placeholder="Capture key takeaways, implementation notes, and follow-up tasks..."
            />
          </div>

          <ul v-else class="space-y-2">
            <li
              v-for="resource in currentLesson.resources"
              :key="resource.url"
              class="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <a
                :href="resource.url"
                target="_blank"
                rel="noopener noreferrer"
                class="text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300"
              >
                {{ resource.title }}
              </a>
              <p class="mt-1 break-all text-xs text-slate-500 dark:text-slate-400">
                {{ resource.url }}
              </p>
            </li>
          </ul>
        </article>

        <div class="flex flex-wrap items-center gap-2">
          <button
            class="btn-secondary"
            :disabled="!previousLesson"
            @click="previousLesson && openLesson(previousLesson.id)"
          >
            Previous Lesson
          </button>
          <button
            class="btn-primary"
            :disabled="!nextLesson"
            @click="nextLesson && openLesson(nextLesson.id)"
          >
            Next Lesson
          </button>
        </div>
      </section>

      <aside class="card-surface h-fit space-y-4">
        <h2 class="font-display text-xl font-bold text-slate-900 dark:text-white">
          Course Lessons
        </h2>

        <ul class="space-y-2">
          <li
            v-for="lesson in courseLessons"
            :key="lesson.id"
            :class="[
              'rounded-xl border p-3 transition',
              lesson.id === currentLesson.id
                ? 'border-brand-500 bg-brand-50 dark:border-brand-500 dark:bg-brand-900/20'
                : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700'
            ]"
          >
            <div class="flex items-start justify-between gap-3">
              <button
                class="min-w-0 text-left"
                @click="openLesson(lesson.id)"
              >
                <p class="text-xs text-slate-500 dark:text-slate-400">
                  Lesson {{ lesson.order }}
                </p>
                <p class="truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {{ lesson.title }}
                </p>
              </button>

              <button
                class="rounded-md border border-slate-300 px-2 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500"
                @click="toggleLessonStatus(lesson.id)"
              >
                {{
                  lmsStore.isLessonComplete(selectedCourse.id, lesson.id)
                    ? 'Done'
                    : 'Mark'
                }}
              </button>
            </div>
            <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {{ lesson.durationMinutes }} min
            </p>
          </li>
        </ul>
      </aside>
    </div>
  </div>
</template>
