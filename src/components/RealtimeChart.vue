<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue';
import * as echarts from 'echarts';
import { LineChart, TrendingUp, TrendingDown, Target, Clock } from 'lucide-vue-next';

const props = defineProps<{
  currentAssets: number;
  fireRequiredAssets: number;
  currentAge: number;
  fireAge: number;
  lifeExpectancy: number;
  yearlySavings: number;
  expectedReturnRate: number;
  annualExpenses: number;
}>();

const chartRef = ref<HTMLDivElement>();
let chartInstance: echarts.ECharts | null = null;

// 计算资产走向数据
const assetData = computed(() => {
  const data: { age: number; assets: number }[] = [];
  const returnRate = props.expectedReturnRate / 100 || 0.05;
  const inflationRate = 0.025;
  
  let currentAssets = props.currentAssets;
  const yearsUntilFire = props.fireAge - props.currentAge;
  const yearsUntilDeath = props.lifeExpectancy - props.currentAge;
  
  const fireYearExpenses = props.annualExpenses * Math.pow(1 + inflationRate, yearsUntilFire);

  for (let year = 0; year <= yearsUntilDeath; year++) {
    const age = props.currentAge + year;
    data.push({
      age,
      assets: Math.max(0, currentAssets),
    });

    if (year < yearsUntilFire) {
      currentAssets = currentAssets * (1 + returnRate) + props.yearlySavings;
    } else {
      const adjustedExpenses = fireYearExpenses * Math.pow(1 + inflationRate, year - yearsUntilFire);
      const netChange = currentAssets * returnRate - adjustedExpenses;
      currentAssets = currentAssets + netChange;
    }
  }

  return data;
});

// FIRE线位置索引
const fireLineIndex = computed(() => {
  return assetData.value.findIndex(d => d.age >= props.fireAge);
});

// 资金耗尽位置索引
const depletionIndex = computed(() => {
  return assetData.value.findIndex(d => d.assets <= 0);
});

// Y轴格式化
const formatYAxis = (value: number) => {
  if (Math.abs(value) >= 10000000) return (value / 10000000).toFixed(1) + '千万';
  if (Math.abs(value) >= 10000) return (value / 10000).toFixed(0) + '万';
  return value.toFixed(0);
};

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return;
  
  chartInstance = echarts.init(chartRef.value);
  updateChart();
};

// 更新图表
const updateChart = () => {
  if (!chartInstance) return;

  const data = assetData.value;
  const fireIdx = fireLineIndex.value;
  const depletionIdx = depletionIndex.value;
  
  // 资产数据点
  const assetsSeries = data.map(d => d.assets);
  const ages = data.map(d => d.age + '岁');

  // FIRE目标线
  // const fireTargetLine = data.map(() => props.fireRequiredAssets);

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e5e7eb',
      borderWidth: 1,
      textStyle: {
        color: '#374151'
      },
      formatter: (params: any) => {
        const age = params[0].axisValue;
        const asset = params[0].value;
        let html = `<div style="font-weight: 600; margin-bottom: 4px;">${age}</div>`;
        html += `<div>资产: <span style="color: #22c55e; font-weight: 500;">${formatYAxis(asset)}</span></div>`;
        if (fireIdx >= 0 && data.indexOf(data.find(d => d.age + '岁' === age)!) === fireIdx) {
          html += `<div style="color: #f59e0b; margin-top: 4px;">🎯 FIRE 时点</div>`;
        }
        if (depletionIdx >= 0 && data.indexOf(data.find(d => d.age + '岁' === age)!) === depletionIdx) {
          html += `<div style="color: #ef4444; margin-top: 4px;">⚠️ 资金耗尽</div>`;
        }
        return html;
      }
    },
    legend: {
      show: false
    },
    grid: {
      left: 70,
      right: 30,
      top: 40,
      bottom: 50
    },
    xAxis: {
      type: 'category',
      data: ages,
      axisLine: {
        lineStyle: {
          color: '#d1d5db'
        }
      },
      axisLabel: {
        color: '#6b7280',
        fontSize: 11,
        interval: Math.floor(data.length / 6)
      },
      axisTick: {
        show: false
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: '#6b7280',
        fontSize: 11,
        formatter: formatYAxis
      },
      splitLine: {
        lineStyle: {
          color: '#e5e7eb',
          type: 'dashed'
        }
      },
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      }
    },
    series: [
      // 面积图
      {
        name: '资产变化',
        type: 'line',
        data: assetsSeries,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: {
          color: '#22c55e'
        },
        lineStyle: {
          width: 3,
          color: '#22c55e'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(34, 197, 94, 0.3)' },
            { offset: 1, color: 'rgba(34, 197, 94, 0.05)' }
          ])
        },
        markLine: {
          silent: true,
          symbol: 'none',
          lineStyle: {
            type: 'dashed'
          },
          data: [
            // FIRE目标线
            {
              yAxis: props.fireRequiredAssets,
              lineStyle: {
                color: '#f59e0b',
                width: 2
              },
              label: {
                formatter: 'FIRE目标',
                position: 'end',
                color: '#f59e0b',
                fontSize: 11
              }
            },
            // FIRE时点线
            ...(fireIdx >= 0 ? [{
              xAxis: fireIdx,
              lineStyle: {
                color: '#f59e0b',
                width: 2,
                type: 'dashed' as const
              },
              label: {
                formatter: `FIRE ${props.fireAge}岁`,
                position: 'insideEndTop' as 'insideEndTop',
                color: '#f59e0b',
                fontSize: 11
              }
            }] : []),
            // 资金耗尽线
            ...(depletionIdx > 0 && depletionIdx < data.length - 1 ? [{
              xAxis: depletionIdx,
              lineStyle: {
                color: '#ef4444',
                width: 2,
                type: 'dashed' as const
              },
              label: {
                formatter: `耗尽 ${data[depletionIdx].age}岁`,
                position: 'insideEndBottom' as 'insideEndBottom',
                color: '#ef4444',
                fontSize: 11
              }
            }] : [])
          ]
        }
      }
    ]
  };

  chartInstance.setOption(option, true);
};

// 监听数据变化
watch(
  () => [
    props.currentAssets,
    props.yearlySavings,
    props.fireAge,
    props.fireRequiredAssets,
    props.currentAge,
    props.lifeExpectancy,
    props.annualExpenses
  ],
  () => {
    updateChart();
  }
);

// 响应式
const handleResize = () => {
  chartInstance?.resize();
};

onMounted(() => {
  initChart();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  chartInstance?.dispose();
});
</script>

<template>
  <div class="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-6">
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center gap-2">
        <LineChart class="w-6 h-6 text-emerald-600" />
        <h3 class="text-lg font-semibold text-gray-800">未来资产走向预测</h3>
      </div>
      <div class="flex items-center gap-4 text-sm">
        <div class="flex items-center gap-1">
          <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
          <span class="text-gray-600">资产变化</span>
        </div>
        <div class="flex items-center gap-1">
          <div class="w-3 h-0.5 bg-amber-500"></div>
          <span class="text-gray-600">FIRE目标</span>
        </div>
        <div class="flex items-center gap-1">
          <div class="w-3 h-0.5 bg-red-500"></div>
          <span class="text-gray-600">资金耗尽</span>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-4 gap-4 mb-6">
      <div class="bg-white/60 rounded-lg p-3 border border-emerald-100">
        <div class="flex items-center gap-2 text-gray-600 text-xs mb-1">
          <Clock class="w-3 h-3" />
          <span>FIRE时年龄</span>
        </div>
        <p class="text-lg font-bold text-emerald-600">{{ fireAge }}岁</p>
      </div>
      <div class="bg-white/60 rounded-lg p-3 border border-emerald-100">
        <div class="flex items-center gap-2 text-gray-600 text-xs mb-1">
          <Target class="w-3 h-3" />
          <span>FIRE目标</span>
        </div>
        <p class="text-lg font-bold text-gray-800">{{ (fireRequiredAssets / 10000).toFixed(0) }}万</p>
      </div>
      <div class="bg-white/60 rounded-lg p-3 border border-emerald-100">
        <div class="flex items-center gap-2 text-gray-600 text-xs mb-1">
          <TrendingUp v-if="depletionIndex < 0 || depletionIndex > assetData.length - 1" class="w-3 h-3" />
          <TrendingDown v-else class="w-3 h-3" />
          <span>资金耗尽</span>
        </div>
        <p class="text-lg font-bold" :class="depletionIndex < 0 || depletionIndex > assetData.length - 1 ? 'text-emerald-600' : 'text-red-500'">
          {{ depletionIndex > 0 && depletionIndex < assetData.length - 1 ? `${assetData[depletionIndex]?.age}岁` : '充足' }}
        </p>
      </div>
      <div class="bg-white/60 rounded-lg p-3 border border-emerald-100">
        <div class="flex items-center gap-2 text-gray-600 text-xs mb-1">
          <TrendingUp class="w-3 h-3" />
          <span>年储蓄</span>
        </div>
        <p class="text-lg font-bold" :class="yearlySavings >= 0 ? 'text-emerald-600' : 'text-red-500'">
          {{ (yearlySavings / 10000).toFixed(1) }}万
        </p>
      </div>
    </div>

    <div class="bg-white rounded-xl border border-gray-200 p-2">
      <div ref="chartRef" class="w-full h-[300px]"></div>
    </div>

    <div class="mt-4 flex items-center justify-between text-sm">
      <p class="text-gray-500">
        基于 {{ (expectedReturnRate || 5) }}% 年化收益率和 2.5% 通胀率计算
      </p>
      <div v-if="depletionIndex < 0 || depletionIndex > assetData.length - 1" class="flex items-center gap-1 text-emerald-600">
        <TrendingUp class="w-4 h-4" />
        <span class="font-medium">资产充足，可支撑到预期寿命</span>
      </div>
    </div>
  </div>
</template>
