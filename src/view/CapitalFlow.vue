<script setup lang="ts">
    import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
    import Card from '@/components/Card.vue'
    import FormInput from '@/components/FormInput.vue'
    import { ArrowDownToLine, CirclePlusIcon } from 'lucide-vue-next';
    import { useCapitalFlow, defaultFormData } from '@/composables/useCapitalFlow';
    import * as echarts from 'echarts';
    import * as XLSX from 'xlsx';
    import { saveAs } from 'file-saver';

    const {
        formData,
        monthlyTotalIncome,
        annualTotalIncome,
        monthlySavings,
        yearlySavings,
        monthlySocialSecurity,
        annualSocialSecurity,
        monthlyHousingFund,
        annualHousingFund,
        monthlyExpenses,
        annualExpenses,
        annualTax,
        futureMonthlySaving,
        futureYearlySaving
    } = useCapitalFlow();

    const chartRef = ref<HTMLDivElement | null>(null);
    const radio1 = ref('monthly');
    const radio2 = ref('chart');
    const otherCostNum = ref(0);
    const defaultForm = JSON.parse(JSON.stringify(defaultFormData));   // 深拷贝默认表单数据

    const chartData = computed(() => {     // 组装图表数据源
        if (radio1.value === 'yearly'){
            return {
                assetsSeries: futureYearlySaving.value ? futureYearlySaving.value : [],
                xName: '年份'
            };
        }
        else if (radio1.value === 'monthly'){
            return {
                assetsSeries: futureMonthlySaving.value ? futureMonthlySaving.value : [],
                xName: '月份'
            };
        }
        else {
            return {
                assetsSeries: [],
                xName: ''
            };
        }
    })

    const chartOption = computed(() => {        
        // 生成时段标签
        const {assetsSeries, xName} = chartData.value;
        const timeLabels = assetsSeries ? assetsSeries.map(d => d.time) : [];
        const values = assetsSeries ? assetsSeries.map(d => d.totalAssets) : [];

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
                },
                formatter: (params: any) => {
                    if (!params || params.length === 0) return '';
                    const data = params[0];
                    return `${data.name}<br/>${data.seriesName}: ${data.value.toFixed(2)} 万元`;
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
                name: xName,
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
                    data: values,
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
        if (chartInstance && radio2.value === 'chart') {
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
    watch(radio2, (newVal, oldVal) => {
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

    watch(radio1, () => {
        nextTick(() => {
            refreshChart();
        });
    });

    onMounted(() => {
        if (radio2.value === 'chart') {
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
        console.log(row, column);
        return Number(cellValue).toFixed(2);   // 保留两位小数
    };

    const handleReset = () => {
        formData.value = defaultForm;   // 重置表单数据
        otherCostNum.value = 0;      // 重置其他费用数量
        formData.value.monthlyOther = Array(otherCostNum.value).fill(0);   // 清空其他费用数组
    };

    const handleOtherCost = () => {
        otherCostNum.value += 1;
        formData.value.monthlyOther.push(0);
    }

    const handleExportExcel = () => {
        let tableName = "";
        if (radio1.value === 'yearly'){
            tableName = "年度累计资产预测结果.xlsx";
        }
        else if (radio1.value === 'monthly'){
            tableName = "月度累计资产预测结果.xlsx";
        }

        // 创建一个工作簿
        const workbook = XLSX.utils.book_new();
        
        // 将表格数据转换为工作表
        const worksheet = XLSX.utils.json_to_sheet(chartData.value.assetsSeries);
        
        // 将工作表添加到工作簿
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
        
        // 生成 Excel 文件
        const excelBuffer = XLSX.write(workbook, {
            bookType: 'xlsx',
            type: 'array'
        });
        
        // 创建 Blob 对象
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        
        // 使用 file-saver 库下载文件
        saveAs(blob, tableName);
    }

</script>

<template>
    <main class="flex flex-col items-center min-h-screen gap-1">
        <div class="my-8 grid grid-cols-2 grid-rows-1 gap-4">
            <!-- 左边结果显示区 -->
            <div class="flex flex-col justify-start gap-6">
                <Card title="收支预览" icon="🗒️">
                    <div class="p-4 bg-gray-50 rounded-xl border border-gray-200">
                        <div class="flex justify-between items-center my-2">
                            <span class="text-base text-gray-600">月总收入</span>
                            <span class="text-base text-gray-700">
                                {{ monthlyTotalIncome.toFixed(2).toLocaleString() }} 万元
                            </span>
                        </div>
                        <div class="flex justify-between items-center my-2">
                            <span class="text-base text-gray-600">年总收入</span>
                            <span class="text-base text-gray-700">
                                {{ annualTotalIncome.toFixed(2).toLocaleString() }} 万元
                            </span>
                        </div>
                        <hr class="my-4">
                        <div class="flex justify-between items-center my-2">
                            <span class="text-base text-gray-600">月社保缴费</span>
                            <span class="text-base text-gray-700">
                                {{ (monthlySocialSecurity || 0).toFixed(0).toLocaleString() }} 元
                            </span>
                        </div>
                        <div class="flex justify-between items-center my-2">
                            <span class="text-base text-gray-600">年社保缴费</span>
                            <span class="text-base text-gray-700">
                                {{ (annualSocialSecurity || 0).toFixed(0).toLocaleString() }} 元
                            </span>
                        </div>
                        <div class="flex justify-between items-center my-2">
                            <span class="text-base text-gray-600">月公积金</span>
                            <span class="text-base text-gray-700">
                                {{ (monthlyHousingFund || 0).toFixed(0).toLocaleString() }} 元
                            </span>
                        </div>
                        <div class="flex justify-between items-center my-2">
                            <span class="text-base text-gray-600">年公积金</span>
                            <span class="text-base text-gray-700">
                                {{ (annualHousingFund || 0).toFixed(0).toLocaleString() }} 元
                            </span>
                        </div>
                        <hr class="my-4">
                        <div class="flex justify-between items-center my-2">
                            <span class="text-base text-gray-600">月总支出</span>
                            <span class="text-base text-gray-800">
                                {{ (monthlyExpenses || 0).toFixed(0).toLocaleString() }} 元
                            </span>
                        </div>
                        <div class="flex justify-between items-center my-2">
                            <span class="text-base text-gray-600">年总支出</span>
                            <span class="text-base text-gray-700">
                                {{ (annualExpenses || 0).toFixed(0).toLocaleString() }} 元
                            </span>
                        </div>
                        <div class="flex justify-between items-center my-2">
                            <span class="text-base text-gray-600">年总纳税</span>
                            <span class="text-base text-gray-700">
                                {{ (annualTax || 0).toFixed(0).toLocaleString() }} 元
                            </span>
                        </div>
                        <hr class="my-4">
                        <div class="flex justify-between items-center my-2">
                            <span class="text-base text-gray-600">月净储蓄额</span>
                            <span class="text-base text-gray-600">
                                {{ (monthlySavings - monthlyHousingFund || 0).toFixed(0).toLocaleString() }} 元
                            </span>
                        </div>
                        <div class="flex justify-between items-center my-2">
                            <span class="text-base text-gray-600">月储蓄额</span>
                            <span class="text-base text-gray-600">
                                {{ (monthlySavings || 0).toFixed(0).toLocaleString() }} 元
                            </span>
                        </div>
                        <div class="flex justify-between items-center my-2">
                            <span class="text-base text-gray-600">年净储蓄额</span>
                            <span class="text-base text-gray-600">
                                {{ (yearlySavings - annualHousingFund || 0).toFixed(0).toLocaleString() }} 元
                            </span>
                        </div>
                        <div class="flex justify-between items-center my-2">
                            <span class="text-base font-bold text-gray-600">年储蓄额（含公积金存款）</span>
                            <span class="text-lg font-bold" :class="(yearlySavings || 0) >= 0 ? 'text-emerald-600' : 'text-red-500'">
                                {{ (yearlySavings || 0).toFixed(0).toLocaleString() }} 元
                            </span>
                        </div>
                    </div>
                </Card>

                <Card title="资产预测" icon="📈" class="relative">
                    <div class="absolute top-7 right-7 flex gap-5 justify-end">
                        <el-radio-group v-model="radio1" size="small" fill="#3293DC">
                            <el-radio-button label="月度" value="monthly" />
                            <el-radio-button label="年度" value="yearly" />
                        </el-radio-group>
                        <el-radio-group v-model="radio2" size="small" fill="#26976A">
                            <el-radio-button label="折线图" value="chart" />
                            <el-radio-button label="表格" value="table" />
                        </el-radio-group>
                    </div>
                    
                    <div v-if="radio2 === 'chart'" ref="chartRef" class="w-full h-96 max-h-96"></div>
                    <div v-if="radio2 === 'table'" class="absolute top-15 right-7">
                        <ArrowDownToLine @click="handleExportExcel" class="w-5 h-5 text-gray-500 hover:text-gray-700 cursor-pointer"/>
                    </div>

                    <div v-if="radio2 === 'table'" class="flex flex-col items-center justify-start gap-1">
                        <h2 class="text-0.5xl font-semibold text-gray-800">累计资产预测详情</h2>
                        <el-table :data="chartData.assetsSeries" border stripe style="width: 100%">
                            <el-table-column prop="time" :label="chartData.xName" format="date" />
                            <el-table-column prop="netAssets" label="累计净储蓄（万元）"  :formatter="formatAssets" />
                            <el-table-column prop="housingFund" label="累计公积金（万元）"  :formatter="formatAssets" />
                            <el-table-column prop="totalAssets" label="累计总资产（万元）"  :formatter="formatAssets" />
                        </el-table>
                    </div>
                </Card>
                <button @click="handleReset">重置</button>
            </div>

            <!-- 右边输入区 -->
            <div class="flex flex-col justify-start gap-6">
                <!-- 资产盘点 -->
                <Card title="资产盘点" icon="💰">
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
                <Card title="收入规划" icon="💵">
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

                <!-- 五险一金信息 -->
                <Card title="五险一金" icon="🩹">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput
                        v-model="formData.pensionSecurityRate"
                        label="养老保险缴纳比例"
                        placeholder=""
                        suffix="%"
                        :min="0"
                        />
                        <FormInput
                        v-model="formData.medicalSecurityRate"
                        label="医疗保险缴纳比例"
                        placeholder=""
                        suffix="%"
                        :min="0"
                        />
                        <FormInput
                        v-model="formData.unemploymentSecurityRate"
                        label="失业保险缴纳比例"
                        placeholder=""
                        suffix="%"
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

                <!-- 金融参数 -->
                <Card title="金融参数" icon="🏦">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput
                        v-model="formData.housingFundRate"
                        label="公积金储蓄利率"
                        placeholder=""
                        suffix="%"
                        :min="0"
                        />
                        <FormInput
                        v-model="formData.returnRate"
                        label="资产年回报率"
                        placeholder=""
                        suffix="%"
                        :min="0"
                        />
                        <FormInput
                        v-model="formData.inflationRate"
                        label="通胀率"
                        placeholder=""
                        suffix="%"
                        :min="0"
                        />
                        <FormInput
                        v-model="formData.currentTime"
                        label="当前月份/年份"
                        placeholder="1"
                        suffix="月/年"
                        :min="1"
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
                        v-model="formData.annualCommercialInsurance"
                        label="年商业保险"
                        placeholder=""
                        suffix="元"
                        :min="0"
                        />
                        <FormInput
                        v-for="index in otherCostNum"
                        :key="index"
                        v-model="formData.monthlyOther[index - 1]"
                        :label="`月其他${index}`"
                        placeholder=""
                        suffix="元"
                        :min="0"
                        />
                        <div class="flex justify-center items-center py-2">
                            <CirclePlusIcon @click="handleOtherCost" class="w-5 h-5 text-gray-500 hover:text-gray-700 cursor-pointer" />
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    </main>
</template>

<style scoped> 
    button {
        @apply mx-auto w-36 h-14 bg-white hover:bg-gray-50 text-gray-700 font-medium rounded-xl transition-all duration-300 
        border border-gray-300 shadow-sm hover:shadow cursor-pointer
    }
</style>