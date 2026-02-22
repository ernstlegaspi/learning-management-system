<script setup lang="ts">
const lmsStore = useLmsStore()

const savedCourses = computed(() => lmsStore.wishlistedCourses)

function clearWishlist() {
  for (const course of [...savedCourses.value]) {
    lmsStore.toggleWishlist(course.id)
  }
}
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-start justify-between gap-4">
      <div class="space-y-2">
        <p class="text-sm font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300">
          Wishlist
        </p>
        <h1 class="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Saved Courses
        </h1>
        <p class="text-sm text-slate-600 dark:text-slate-300">
          Bookmark interesting courses and return when you are ready to start.
        </p>
      </div>

      <button
        v-if="savedCourses.length"
        class="btn-secondary"
        @click="clearWishlist"
      >
        Clear wishlist
      </button>
    </header>

    <section v-if="savedCourses.length" class="grid gap-5 md:grid-cols-2">
      <CourseCard
        v-for="course in savedCourses"
        :key="course.id"
        :course="course"
      />
    </section>

    <article v-else class="card-surface text-center">
      <h2 class="font-display text-2xl font-bold text-slate-900 dark:text-white">
        Your wishlist is empty.
      </h2>
      <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Save courses from the listing or detail pages to keep them in this view.
      </p>
      <NuxtLink class="btn-primary mt-4" to="/courses">
        Browse courses
      </NuxtLink>
    </article>
  </div>
</template>
