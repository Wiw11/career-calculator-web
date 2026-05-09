<script setup lang="ts">
  import { ref } from 'vue';
  import { Flame, Banknote } from 'lucide-vue-next';
  import { useRouter } from 'vue-router';

  const router = useRouter()

  const activeTabName = ref("fire-calculator");

  const handleFireCalculatorClick =() => {
    activeTabName.value = "fire-calculator";
    router.push("/");
  }

  const handleCapitalFlowManagementClick =() => {
    activeTabName.value = "capital-flow";
    router.push("/capital-flow");
  }

</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-50 to-slate-100 text-gray-800">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200 shadow-sm">
      <div class="flex gap-10 max-w-6xl mx-auto px-4 py-6" >
        <div class="flex items-center gap-3" @click="handleFireCalculatorClick">
          <div class="w-12 h-12 rounded-xl flex items-center justify-center hover:shadow-lg"
          :class="activeTabName === 'fire-calculator'? 'activeTabClass' : 'disactiveTabClass'"
          >
            <Flame class="w-7 h-7 text-white"/>
          </div>
          <div>
            <h1 class="text-2xl font-bold text-gray-800">FIRE 计算器</h1>
            <p class="text-sm text-gray-500">提前退休财务规划工具</p>
          </div>
        </div>

        <div class="flex items-center gap-3" @click="handleCapitalFlowManagementClick">
          <div class="w-12 h-12 rounded-xl flex items-center justify-center hover:shadow-lg"
          :class="activeTabName === 'capital-flow'? 'activeTabClass' : 'disactiveTabClass'"
          >
            <Banknote class="w-7 h-7 text-white"/>
          </div>
          <div>
            <h1 class="text-2xl font-bold text-gray-800">日常资金流管理</h1>
            <p class="text-sm text-gray-500">记录并预测日常收入与支出</p>
          </div>
        </div>
      </div>
    </header>

    <router-view />
  </div>
</template>

<style>
  .activeTabClass {
    @apply bg-gradient-to-br from-red-500 to-orange-500;
  }
  .disactiveTabClass {
    @apply bg-gradient-to-br from-gray-400 to-gray-500; ;
  }
</style>