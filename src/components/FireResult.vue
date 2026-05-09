<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted} from 'vue';
import * as echarts from 'echarts';
import type { FireResult, FireType } from '../types/fire';
import { Coins, TrendingUp, Target, Clock, PiggyBank, Sparkles } from 'lucide-vue-next';

const props = defineProps<{
  result: FireResult;
  fireTypeName: string;
  fireTypeDescription: string;
}>();

const successRateRef = ref<HTMLDivElement>();
let chartInstance: echarts.ECharts | null = null;

const getFireTypeColor = (type: FireType): string => {
  const colors: Record<FireType, string> = {
    fat: 'text-emerald-600',
    lean: 'text-blue-600',
    barista: 'text-yellow-600',
    coast: 'text-purple-600',
    impossible: 'text-red-600',
  };
  return colors[type];
};

const initChart = (rate: number) => {
  if (!successRateRef.value) return;
  
  chartInstance = echarts.init(successRateRef.value);
  
  const option: echarts.EChartsOption = {
    series: [
      {
        type: 'gauge',
        startAngle: 90,
        endAngle: -270,
        radius: '90%',
        pointer: {
          show: false
        },
        progress: {
          show: true,
          overlap: false,
          roundCap: true,
          clip: false,
          itemStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 1, y2: 0,
              colorStops: [
                { offset: 0, color: rate >= 60 ? '#22c55e' : rate >= 40 ? '#eab308' : '#ef4444' },
                { offset: 1, color: rate >= 60 ? '#10b981' : rate >= 40 ? '#ca8a04' : '#dc2626' }
              ]
            }
          }
        },
        axisLine: {
          lineStyle: {
            width: 12,
            color: [[1, '#e5e7eb']]
          }
        },
        splitLine: {
          show: false
        },
        axisTick: {
          show: false
        },
        axisLabel: {
          show: false
        },
        data: [{
          value: rate,
          name: '成功率',
          title: {
            offsetCenter: ['0%', '30%'],
            color: '#6b7280',
            fontSize: 12
          },
          detail: {
            offsetCenter: ['0%', '0%'],
            color: rate >= 80 ? '#22c55e' : rate >= 60 ? '#3b82f6' : rate >= 40 ? '#eab308' : '#ef4444',
            fontSize: 28,
            fontWeight: 'bold',
            formatter: '{value}%'
          }
        }],
        detail: {
          valueAnimation: true,
          fontSize: 28,
          fontWeight: 'bold',
          color: '#374151',
          formatter: '{value}%'
        }
      }
    ]
  };

  chartInstance.setOption(option);
};

watch(() => props.result.fireSuccessRate, (newRate) => {
  if (chartInstance) {
    initChart(newRate);
  }
});

const handleResize = () => {
  chartInstance?.resize();
};

onMounted(() => {
  initChart(props.result.fireSuccessRate);
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  chartInstance?.dispose();
});
</script>

<template>
  <div class="space-y-6">

    <!-- 总体结论 -->
    <div class="grid grid-cols-2 gap-4">
      <!-- 成功率 -->
      <div class="text-center p-6 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border border-emerald-200">
        <p class="text-gray-600 mb-4">FIRE 可行性成功率</p>
        <div ref="successRateRef" class="w-36 h-36 mx-auto"></div>
      </div>

      <!-- FIRE类型 -->
      <div class="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-200 p-6">
        <div class="flex items-center gap-2 mb-2">
          <Sparkles class="w-5 h-5 text-amber-500" />
          <span class="text-gray-600">FIRE 类型</span>
        </div>
        <p class="text-xl font-semibold mb-2" :class="getFireTypeColor(result.fireType)">
          {{ fireTypeName }}
        </p>
        <p class="text-gray-600 text-sm">{{ fireTypeDescription }}</p>
      </div>
    </div>

    <!-- 核心指标 -->
    <div class="grid grid-cols-2 gap-4">
      <div class="bg-gray-50 rounded-xl p-4 border border-gray-200">
        <div class="flex items-center gap-2 mb-2">
          <Target class="w-4 h-4 text-emerald-500" />
          <span class="text-sm text-gray-600">所需总资产</span>
        </div>
        <p class="text-xl font-bold text-gray-800">
          {{ (result.fireRequiredAssets / 10000).toFixed(1) }}万
        </p>
      </div>

      <div class="bg-gray-50 rounded-xl p-4 border border-gray-200">
        <div class="flex items-center gap-2 mb-2">
          <PiggyBank class="w-4 h-4 text-blue-500" />
          <span class="text-sm text-gray-600">当前可投资资产</span>
        </div>
        <p class="text-xl font-bold text-gray-800">
          {{ (result.totalInvestmentAssets / 10000).toFixed(1) }}万
        </p>
      </div>

      <div class="bg-gray-50 rounded-xl p-4 border border-gray-200">
        <div class="flex items-center gap-2 mb-2">
          <TrendingUp class="w-4 h-4 text-orange-500" />
          <span class="text-sm text-gray-600">资产缺口</span>
        </div>
        <p class="text-xl font-bold" :class="result.assetGap > 0 ? 'text-red-500' : 'text-emerald-500'">
          {{ result.assetGap > 0 ? (result.assetGap / 10000).toFixed(1) + '万' : '已达成' }}
        </p>
      </div>

      <div class="bg-gray-50 rounded-xl p-4 border border-gray-200">
        <div class="flex items-center gap-2 mb-2">
          <Clock class="w-4 h-4 text-purple-500" />
          <span class="text-sm text-gray-600">达成所需年限</span>
        </div>
        <p class="text-xl font-bold text-gray-800">
          {{ result.yearsToFire >= 999 ? '∞' : result.yearsToFire + '年' }}
        </p>
      </div>

      <div class="bg-gray-50 rounded-xl p-4 border border-gray-200">
        <div class="flex items-center gap-2 mb-2">
          <Coins class="w-4 h-4 text-emerald-500" />
          <span class="text-sm text-gray-600">月养老金预估</span>
        </div>
        <p class="text-xl font-bold text-gray-800">
          {{ result.monthlyPension.toLocaleString() }}元
        </p>
      </div>

      <div class="bg-gray-50 rounded-xl p-4 border border-gray-200">
        <div class="flex items-center gap-2 mb-2">
          <span class="text-sm text-gray-600">被动收入覆盖比</span>
        </div>
        <p class="text-xl font-bold" :class="result.passiveIncomeRatio >= 50 ? 'text-emerald-500' : 'text-gray-800'">
          {{ result.passiveIncomeRatio.toFixed(1) }}%
        </p>
      </div>
    </div>
  </div>
</template>
