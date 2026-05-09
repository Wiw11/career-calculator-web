<script setup lang="ts">
interface Option {
  value: string;
  label: string;
}

defineProps<{
  label: string;
  options: Option[];
}>();

const model = defineModel<string>();
</script>

<template>
  <div class="space-y-1">
    <label class="block text-sm text-gray-600 font-medium">{{ label }}</label>
    <select
      v-model="model"
      class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 transition-all duration-200 hover:border-gray-300 focus:border-emerald-500 cursor-pointer appearance-none"
      style="background-image: url('data:image/svg+xml;charset=UTF-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 fill=%22none%22 viewBox=%220 0 20 20%22%3E%3Cpath stroke=%22%236b7280%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22 stroke-width=%221.5%22 d=%22m6 8 4 4 4-4%22/%3E%3C/svg%3E'); background-repeat: no-repeat; background-position: right 0.75rem center; background-size: 1rem;"
    >
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
  </div>
</template>
