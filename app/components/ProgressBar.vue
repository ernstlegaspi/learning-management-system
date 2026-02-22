<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    value: number
    label?: string
  }>(),
  {
    label: 'Progress'
  }
)

const clampedValue = computed(() => {
  return Math.max(0, Math.min(100, Math.round(props.value)))
})
</script>

<template>
  <div>
    <div class="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
      <span>{{ label }}</span>
      <span>{{ clampedValue }}%</span>
    </div>
    <div class="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800">
      <div
        class="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-500 transition-all duration-300"
        :style="{ width: `${clampedValue}%` }"
      />
    </div>
  </div>
</template>
