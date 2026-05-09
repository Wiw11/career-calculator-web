<script setup lang="ts">
defineProps<{
  title: string;
  icon: string;
  value: number;
  unit?: string;
  highlight?: boolean;
}>();
</script>

<template>
  <div
    :class="[
      'bg-white border rounded-xl p-4 shadow-sm transition-all duration-300',
      highlight
        ? 'border-emerald-500 shadow-emerald-100'
        : 'border-gray-200'
    ]"
  >
    <div class="flex items-center gap-2 mb-2">
      <span class="text-lg">{{ icon }}</span>
      <span class="text-sm text-gray-500">{{ title }}</span>
    </div>
    <div class="flex items-baseline gap-1">
      <span class="text-2xl font-bold text-gray-800">
        {{ value.toLocaleString('zh-CN', { maximumFractionDigits: 0 }) }}
      </span>
      <span v-if="unit" class="text-sm text-gray-400">{{ unit }}</span>
    </div>
  </div>
</template>
