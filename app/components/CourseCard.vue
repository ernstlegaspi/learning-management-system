<script setup lang="ts">
import type { Course } from '~/types/lms'

const props = withDefaults(
  defineProps<{
    course: Course
    showProgress?: boolean
  }>(),
  {
    showProgress: false
  }
)

const lmsStore = useLmsStore()

const priceLabel = computed(() => {
  return props.course.price === 0 ? 'Free' : `$${props.course.price}`
})

const learnPath = computed(() => {
  const firstLesson = lmsStore.getFirstLesson(props.course.id)
  if (!firstLesson) {
    return `/courses/${props.course.slug}`
  }

  return `/learn/${props.course.slug}/${firstLesson.id}`
})
</script>

<template>
  <article class="card-surface flex h-full flex-col justify-between">
    <div>
      <div class="mb-4 flex items-start justify-between gap-3">
        <span class="pill">{{ course.category }}</span>
        <button
          class="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500"
          @click="lmsStore.toggleWishlist(course.id)"
        >
          {{ lmsStore.isWishlisted(course.id) ? 'Saved' : 'Save' }}
        </button>
      </div>

      <h3 class="font-display text-xl font-semibold text-slate-900 dark:text-white">
        {{ course.title }}
      </h3>
      <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">
        {{ course.subtitle }}
      </p>

      <div class="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400">
        <p>
          <span class="font-semibold text-slate-700 dark:text-slate-200">Level:</span>
          {{ course.level }}
        </p>
        <p>
          <span class="font-semibold text-slate-700 dark:text-slate-200">Duration:</span>
          {{ course.durationHours }}h
        </p>
        <p>
          <span class="font-semibold text-slate-700 dark:text-slate-200">Rating:</span>
          {{ course.rating }}
        </p>
        <p>
          <span class="font-semibold text-slate-700 dark:text-slate-200">Reviews:</span>
          {{ course.reviewsCount }}
        </p>
      </div>
    </div>

    <div class="mt-6">
      <ProgressBar
        v-if="showProgress && lmsStore.isEnrolled(course.id)"
        :value="lmsStore.getCourseProgress(course.id)"
      />

      <div class="mt-5 flex items-center justify-between gap-3">
        <p class="text-lg font-semibold text-slate-900 dark:text-white">
          {{ priceLabel }}
        </p>

        <div class="flex items-center gap-2">
          <NuxtLink class="btn-secondary" :to="`/courses/${course.slug}`">
            Details
          </NuxtLink>
          <NuxtLink class="btn-primary" :to="learnPath">
            {{ lmsStore.isEnrolled(course.id) ? 'Continue' : 'Preview' }}
          </NuxtLink>
        </div>
      </div>
    </div>
  </article>
</template>
