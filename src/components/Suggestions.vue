<script setup lang="ts">
import { Lightbulb } from 'lucide-vue-next';

defineProps<{
  suggestions: string[];
}>();
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center gap-2">
      <Lightbulb class="w-5 h-5 text-amber-500" />
      <span class="text-gray-700 font-medium">个性化建议</span>
    </div>

    <ul class="space-y-3">
      <li
        v-for="(suggestion, index) in suggestions"
        :key="index"
        class="flex gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg"
      >
        <span class="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-sm font-medium">
          {{ index + 1 }}
        </span>
        <span class="text-gray-600 text-sm leading-relaxed">{{ suggestion }}</span>
      </li>
    </ul>
  </div>
</template>
