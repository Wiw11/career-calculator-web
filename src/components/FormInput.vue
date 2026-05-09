<script setup lang="ts">
defineProps<{
  label: string;
  placeholder?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
}>();

const model = defineModel<number>();
</script>

<template>
  <div class="space-y-1">
    <label class="block text-sm text-gray-600 font-medium">{{ label }}</label>
    <div class="relative">
      <input
        v-model.number="model"
        type="number"
        :placeholder="placeholder"
        :min="min"
        :max="max"
        :step="step || 1"
        class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-400 transition-all duration-200 hover:border-gray-300 focus:border-emerald-500"
      />
      <span v-if="suffix" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
        {{ suffix }}
      </span>
    </div>
  </div>
</template>
