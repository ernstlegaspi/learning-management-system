<script setup lang="ts">
const lmsStore = useLmsStore()
const route = useRoute()
const router = useRouter()

const isMenuOpen = ref(false)
const searchTerm = ref('')

const navItems = [
  { label: 'Home', path: '/' },
  { label: 'Courses', path: '/courses' },
  { label: 'My Learning', path: '/my-learning' },
  { label: 'Wishlist', path: '/wishlist' }
]

watch(
  () => route.fullPath,
  () => {
    isMenuOpen.value = false
    searchTerm.value = typeof route.query.q === 'string' ? route.query.q : ''
  },
  { immediate: true }
)

function isActive(path: string): boolean {
  if (path === '/') {
    return route.path === '/'
  }

  return route.path === path || route.path.startsWith(`${path}/`)
}

function runSearch() {
  const cleaned = searchTerm.value.trim()
  if (cleaned) {
    lmsStore.addRecentSearch(cleaned)
    router.push({ path: '/courses', query: { q: cleaned } })
    return
  }

  router.push('/courses')
}
</script>

<template>
  <header class="sticky top-0 z-20 border-b border-slate-200/60 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/75">
    <div class="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <div class="flex flex-wrap items-center gap-4">
        <NuxtLink
          to="/"
          class="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white"
        >
          Learning System
        </NuxtLink>

        <form class="relative min-w-0 flex-1" @submit.prevent="runSearch">
          <input
            v-model="searchTerm"
            list="recent-searches"
            type="search"
            placeholder="Search courses, skills, or instructors..."
            class="h-11 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-brand-800"
          />
          <datalist id="recent-searches">
            <option
              v-for="item in lmsStore.recentSearches"
              :key="item"
              :value="item"
            />
          </datalist>
        </form>

        <button class="btn-secondary lg:hidden" @click="isMenuOpen = !isMenuOpen">
          Menu
        </button>

        <button class="btn-secondary hidden lg:inline-flex" @click="lmsStore.toggleDarkMode()">
          {{ lmsStore.darkMode ? 'Light' : 'Dark' }}
        </button>
      </div>

      <div class="mt-4 flex flex-col gap-3 lg:mt-3 lg:flex-row lg:items-center lg:justify-between">
        <nav
          :class="[
            'gap-2 text-sm font-semibold lg:flex lg:items-center',
            isMenuOpen ? 'grid' : 'hidden lg:flex'
          ]"
        >
          <NuxtLink
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            :class="[
              'rounded-lg px-3 py-2 transition',
              isActive(item.path)
                ? 'bg-slate-900 text-white dark:bg-brand-500 dark:text-slate-950'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white'
            ]"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>

        <button class="btn-secondary lg:hidden" @click="lmsStore.toggleDarkMode()">
          {{ lmsStore.darkMode ? 'Switch to light' : 'Switch to dark' }}
        </button>
      </div>
    </div>
  </header>
</template>
