<script setup lang="ts">
    import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
    import Card from '@/components/Card.vue'
    import FormInput from '@/components/FormInput.vue'
    import { CirclePlusIcon } from 'lucide-vue-next';
    import { useCapitalFlow, defaultFormData } from '@/composables/useCapitalFlow';
    import * as echarts from 'echarts';

    const {
        formData,
        monthlyTotalIncome,
        annualTotalIncome,
        yearlySavings,
        monthlyHousingFund,
        annualHousingFund,
        monthlyExpenses,
        annualExpenses,
        annualTax,
        futureYearlySaving
    } = useCapitalFlow();

    const chartRef = ref<HTMLDivElement | null>(null);
    const radio = ref('chart');
    const otherCost = ref(false);

    const chartOption = computed(() => {        
        // 生成时段标签
        const timeLabels = futureYearlySaving.value ? futureYearlySaving.value.map(d => d.year) : [];
        const assetsSeries = futureYearlySaving.value ? futureYearlySaving.value.map(d => d.assets.toFixed(2)) : [];

        return {
            title: {
            text: '累计储蓄过程预测',
            left: 'center',
            textStyle: {
                fontSize: 18,
                fontWeight: 'bold'
            }
            },
            tooltip: {
                trigger: 'axis',
                axisPointer: {
                    type: 'cross'
                }
            },
            legend: {
                data: ['累计储蓄额'],
                top: 40
            },
            grid: {
                left: '3%',
                right: '3%',
                bottom: '6%',
                top: 80,
                containLabel: true
            },
            xAxis: {
                name: '年份',
                nameLocation: 'middle',
                nameGap: 30,
                type: 'category',
                data: timeLabels,
                boundaryGap: false
            },
            yAxis: [
            {
                type: 'value',
                name: '金额 (万元)',
                position: 'left',
                axisLine: {
                show: true,
                },
                axisLabel: {
                    formatter: '{value}'
                }
            }
            ],
            series: [
                {
                    name: '累计储蓄额',
                    type: 'line',
                    yAxisIndex: 0,
                    data: assetsSeries,
                    smooth: true,
                    itemStyle: {
                        color: '#26976A'
                    }
                }
            ]
        }
    })

    let chartInstance: echarts.ECharts | null = null;

    const initChart = () => {
        if (chartRef.value && !chartInstance) {
            chartInstance = echarts.init(chartRef.value);
            chartInstance.setOption(chartOption.value, true);
        }
    };

    const refreshChart = () => {
        if (!chartRef.value) return;

        if (!chartInstance) {
            chartInstance = echarts.init(chartRef.value);
        }
        
        chartInstance.setOption(chartOption.value, true);
        chartInstance.resize();
    };

    // Watch for chart option changes and update the chart
    watch(chartOption, (newOption) => {
        if (chartInstance && radio.value === 'chart') {
            chartInstance.setOption(newOption, true);
        }
    }, { deep: true });

    // Handle window resize
    const handleResize = () => {
        if (chartInstance) {
            chartInstance.resize();
        }
    };

    // Watch for radio change to toggle visibility
    watch(radio, (newVal, oldVal) => {
        if (newVal === 'chart') {
            // 切换到图表视图时，重新初始化图表
            nextTick(() => {
                refreshChart();
            });
        } else if (oldVal === 'chart') {
            // 从图表视图切换到其他视图时，销毁图表实例
            if (chartInstance) {
                chartInstance.dispose();
                chartInstance = null;
            }
        }
    });

    onMounted(() => {
        // Initialize chart if default view is 'chart'
        if (radio.value === 'chart') {
            nextTick(() => {
                initChart();
            });
        }
        window.addEventListener('resize', handleResize);
    });

    onUnmounted(() => {
        if (chartInstance) {
            chartInstance.dispose();
            chartInstance = null;
        }
        window.removeEventListener('resize', handleResize);
    });

    const formatAssets = (row: any, column: any, cellValue: any) => {
        return Number(cellValue).toFixed(2);   // 保留两位小数
    };

    const handleReset = () => {
        formData.value = { ...defaultFormData };
    };

    const handleOtherCost = () => {
        otherCost.value = true;
    }

</script>

<template>
    <main class="flex flex-col items-center justify-center min-h-screen gap-1">
        <div class="mt-8 grid grid-cols-2 grid-rows-1 gap-4">
            <!-- 左边结果显示区 -->
            <div class="flex-col justify-start item-center">
                <Card title="收支预览" icon="🗒️" class="mb-6">
                    <div class="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                        <div class="flex justify-between items-center">
                            <span class="text-gray-600">月总收入</span>
                            <span class="text-xl text-gray-700">
                                {{ monthlyTotalIncome.toLocaleString() }} 万元
                            </span>
                        </div>
                        <div class="flex justify-between items-center mt-2">
                            <span class="text-gray-600">年总收入</span>
                            <span class="text-lg text-gray-700">
                                {{ annualTotalIncome.toLocaleString() }} 万元
                            </span>
                        </div>
                        
                        <hr class="my-4">
                        <div class="flex justify-between items-center">
                            <span class="text-gray-600">月公积金</span>
                            <span class="text-xl text-gray-700">
                                {{ (monthlyHousingFund || 0).toLocaleString() }} 元
                            </span>
                        </div>
                        <div class="flex justify-between items-center mt-2">
                            <span class="text-gray-600">年公积金</span>
                            <span class="text-lg text-gray-700">
                                {{ (annualHousingFund || 0).toFixed(2).toLocaleString() }} 元
                            </span>
                        </div>
                        <hr class="my-4">
                        <div class="flex justify-between items-center">
                            <span class="text-gray-600">月总支出</span>
                            <span class="text-xl text-gray-800">
                                {{ (monthlyExpenses || 0).toLocaleString() }} 元
                            </span>
                        </div>
                        <div class="flex justify-between items-center mt-2">
                            <span class="text-gray-600">年总支出</span>
                            <span class="text-lg text-gray-700">
                                {{ (annualExpenses || 0).toLocaleString() }} 元
                            </span>
                        </div>
                        <div class="flex justify-between items-center mt-2">
                            <span class="text-gray-600">年总纳税</span>
                            <span class="text-lg text-gray-700">
                                {{ (annualTax || 0).toFixed(2).toLocaleString() }} 元
                            </span>
                        </div>
                        <hr class="my-4">
                        <div class="flex justify-between items-center mt-2">
                            <span class="text-gray-600">年储蓄额（含公积金存款）</span>
                            <span class="text-lg font-bold" :class="(yearlySavings || 0) >= 0 ? 'text-emerald-600' : 'text-red-500'">
                                {{ (yearlySavings || 0).toFixed(2).toLocaleString() }} 元
                            </span>
                        </div>
                    </div>
                </Card>

                <Card title="资产预测" icon="📈" class="mb-6 relative">
                    <el-radio-group v-model="radio" size="small" fill="#26976A" class="absolute top-7 right-7">
                        <el-radio-button label="折线图" value="chart" />
                        <el-radio-button label="表格" value="table" />
                    </el-radio-group>
                    <div v-if="radio === 'chart'" ref="chartRef" class="w-full h-96 max-h-96"></div>
                    <div v-if="radio === 'table'" class="flex flex-col items-center justify-start gap-1">
                        <h2 class="text-0.5xl font-semibold text-gray-800">累计资产预测详情</h2>
                        <el-table :data="futureYearlySaving" border stripe style="width: 70%">
                            <el-table-column prop="year" label="年份" width="180" format="date" />
                            <el-table-column prop="assets" label="累计储蓄额（万元）" width="180" :formatter="formatAssets" />
                        </el-table>
                    </div>
                </Card>
            </div>

            <!-- 右边输入区 -->
            <div class="flex-col justify-start">
                <!-- 资产盘点 -->
                <Card title="资产盘点" icon="💰" class="mb-6">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput
                        v-model="formData.currentSaving"
                        label="当前存款"
                        placeholder=""
                        suffix="万元"
                        :min="0"
                        />
                        <FormInput
                        v-model="formData.housingFundBalance"
                        label="公积金余额"
                        placeholder=""
                        suffix="万元"
                        :min="0"
                        />
                    </div>
                </Card>

                <!-- 收入规划 -->
                <Card title="收入规划" icon="💵" class="mb-6">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput
                        v-model="formData.monthlyIncome"
                        label="主业月收入"
                        placeholder=""
                        suffix="万元"
                        :min="0"
                        />
                        <FormInput
                        v-model="formData.sideIncome"
                        label="副业月收入"
                        placeholder=""
                        suffix="万元"
                        :min="0"
                        />
                        <FormInput
                        v-model="formData.otherIncome"
                        label="其他月收入"
                        placeholder=""
                        suffix="万元"
                        :min="0"
                        />
                        <FormInput
                        v-model="formData.incomeGrowthRate"
                        label="年收入增长率"
                        placeholder=""
                        suffix="%"
                        :min="0"
                        />
                    </div>
                </Card>

                <!-- 社保信息 -->
                <Card title="社保信息" icon="🩹" class="mb-6">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput
                        v-model="formData.annualSocialSecurity"
                        label="年社保缴纳金额"
                        placeholder=""
                        suffix="元"
                        :min="0"
                        />
                        <FormInput
                        v-model="formData.housingFundRatio"
                        label="公积金缴纳比例"
                        placeholder=""
                        suffix="%"
                        :min="0"
                        />
                    </div>
                </Card>

                <!-- 消费规划 -->
                <Card title="消费规划" icon="🎯">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput
                        v-model="formData.monthlyRentOrMortgage"
                        label="月房租/房贷"
                        placeholder=""
                        suffix="元"
                        :min="0"
                        />
                        <FormInput
                        v-model="formData.monthlyFood"
                        label="月饮食"
                        placeholder=""
                        suffix="元"
                        :min="0"
                        />
                        <FormInput
                        v-model="formData.monthlyTransport"
                        label="月交通"
                        placeholder=""
                        suffix="元"
                        :min="0"
                        />
                        <FormInput
                        v-model="formData.monthlyHealthCare"
                        label="月医疗"
                        placeholder=""
                        suffix="元"
                        :min="0"
                        />
                        <FormInput
                        v-if="otherCost"
                        v-model="formData.monthlyOther"
                        label="月其他"
                        placeholder=""
                        suffix="元"
                        :min="0"
                        />
                        <div>
                            <CirclePlusIcon @click="handleOtherCost" class="w-5 h-5 text-gray-500" />
                        </div>
                        
                    </div>
                </Card>
            </div>

        </div>

        <button @click="handleReset">重置</button>
    </main>


</template>

<style scoped> 
    button {
        @apply px-8 py-4 bg-white hover:bg-gray-50 text-gray-700 font-medium rounded-xl transition-all duration-300 
        border border-gray-300 shadow-sm hover:shadow cursor-pointer
    }
</style>