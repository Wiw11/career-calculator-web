<script setup lang="ts">
defineProps<{
  title: string;
  icon: string;
}>();
</script>

<template>
  <div class="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
    <div class="flex items-center gap-3 mb-3">
      <span class="text-2xl">{{ icon }}</span>
      <h2 class="text-xl font-semibold text-gray-800">{{ title }}</h2>
    </div>
    <slot />
  </div>
</template>
