export default defineNuxtPlugin(() => {
  const lmsStore = useLmsStore()
  lmsStore.loadPersistedState()
})
