<script setup lang="ts">
    import { ref } from 'vue';
    import {
    useFireCalculator,
    defaultFormData,
    } from '@/composables/useFireCalculator';
    import Card from '@/components/Card.vue';
    import FormInput from '@/components/FormInput.vue';
    import FormSelect from '@/components/FormSelect.vue';
    import SavingsPreview from '@/components/SavingsPreview.vue';
    import FireResult from '@/components/FireResult.vue';
    import Suggestions from '@/components/Suggestions.vue';
    import RealtimeChart from '@/components/RealtimeChart.vue';
    import { Calculator } from 'lucide-vue-next';
    import type { FireResult as FireResultType } from '@/types/fire';

    const {
    formData,
    isCalculating,
    calculationProgress,
    previewResult,
    runFireAnalysis,
    getFireTypeName,
    getFireTypeDescription,
    getSuggestions,
    monthlyTotalIncome,
    annualTotalIncome,
    needsSocialSecurityTopUp,
    } = useFireCalculator();

    const fireResult = ref<FireResultType | null>(null);
    const showAnalysis = ref(false);

    const fireLocationOptions = [
    { value: 'tier1', label: '一线城市（北上广深）' },
    { value: 'tier2', label: '二线城市' },
    { value: 'tier3', label: '三线城市（推荐地理套利）' },
    { value: 'rural', label: '乡村/小镇' },
    ];

    const socialSecurityTopUpOptions = [
    { value: 'none', label: '不补缴' },
    { value: 'low', label: '最低档（年缴 18,000 元）' },
    { value: 'medium', label: '中档（年缴 30,000 元）' },
    { value: 'high', label: '高档（年缴 48,000 元）' },
    { value: 'custom', label: '自定义金额' },
    ];

    const handleRunAnalysis = async () => {
    const result = await runFireAnalysis();
    fireResult.value = result;
    showAnalysis.value = true;
    };

    const handleReset = () => {
    formData.value = { ...defaultFormData };
    fireResult.value = null;
    showAnalysis.value = false;
    };
</script>

<template>
    <main class="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <!-- 资产盘点 -->
        <Card title="资产盘点" icon="💰">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
            v-model="formData.currentSavings"
            label="当前存款"
            placeholder="包括活期、定期、理财等"
            suffix="元"
            :min="0"
            />
            <FormInput
            v-model="formData.housingFundBalance"
            label="公积金余额"
            placeholder="可提取用于购房或退休"
            suffix="元"
            :min="0"
            />
            <FormInput
            v-model="formData.socialSecurityYears"
            label="社保缴费年限"
            placeholder="2026年起需缴满20年"
            suffix="年"
            :min="0"
            :max="50"
            />
            <FormInput
            v-model="formData.propertyValue"
            label="不动产价值"
            placeholder="房产市值"
            suffix="元"
            :min="0"
            />
            <FormInput
            v-model="formData.propertyLoan"
            label="房贷余额"
            placeholder="减去贷款余额"
            suffix="元"
            :min="0"
            />
            <FormInput
            v-model="formData.monthlyRent"
            label="月租金收入"
            placeholder="如有出租房产"
            suffix="元"
            :min="0"
            />
        </div>
        </Card>
        
        <!-- 收入规划 -->
        <Card title="收入规划" icon="💵">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
            v-model="formData.monthlyIncome"
            label="主业月收入"
            placeholder="FIRE前的核心收入"
            suffix="元"
            :min="0"
            />
            <FormInput
            v-model="formData.sideIncome"
            label="副业月收入"
            placeholder="Barista FIRE模式"
            suffix="元"
            :min="0"
            />
            <FormInput
            v-model="formData.incomeGrowthRate"
            label="年收入增长率"
            suffix="%"
            :min="0"
            :max="20"
            :step="0.5"
            />
        </div>

        <!-- 收入预览 -->
        <div class="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
            <div class="flex justify-between items-center">
            <span class="text-gray-600">月总收入</span>
            <span class="text-xl font-bold text-emerald-600">
                {{ monthlyTotalIncome.toLocaleString() }} 元
            </span>
            </div>
            <div class="flex justify-between items-center mt-2">
            <span class="text-gray-600">年总收入</span>
            <span class="text-lg text-gray-700">
                {{ annualTotalIncome.toLocaleString() }} 元
            </span>
            </div>
            <div class="flex justify-between items-center mt-2">
            <span class="text-gray-600">年储蓄额</span>
            <span class="text-lg font-medium" :class="(previewResult.yearlySavings || 0) >= 0 ? 'text-emerald-600' : 'text-red-500'">
                {{ (previewResult.yearlySavings || 0).toLocaleString() }} 元
            </span>
            </div>
        </div>
        </Card>

        <!-- 消费规划 -->
        <Card title="消费规划" icon="🎯">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
            v-model="formData.monthlyRentOrMortgage"
            label="月房租/房贷"
            suffix="元"
            :min="0"
            />
            <FormInput
            v-model="formData.monthlyFood"
            label="月饮食"
            suffix="元"
            :min="0"
            />
            <FormInput
            v-model="formData.monthlyTransport"
            label="月交通"
            suffix="元"
            :min="0"
            />
            <FormInput
            v-model="formData.monthlySubscription"
            label="月订阅/娱乐"
            suffix="元"
            :min="0"
            />
            <FormInput
            v-model="formData.monthlyOther"
            label="月其他"
            suffix="元"
            :min="0"
            />
            <FormInput
            v-model="formData.annualLargeExpense"
            label="年度大额支出"
            placeholder="旅行、医疗等"
            suffix="元"
            :min="0"
            />
        </div>

        <!-- 支出预览 -->
        <div class="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
            <div class="flex justify-between items-center">
            <span class="text-gray-600">月总支出</span>
            <span class="text-xl font-bold text-gray-800">
                {{ (previewResult.monthlyExpenses || 0).toLocaleString() }} 元
            </span>
            </div>
            <div class="flex justify-between items-center mt-2">
            <span class="text-gray-600">年总支出</span>
            <span class="text-lg text-gray-700">
                {{ (previewResult.annualExpenses || 0).toLocaleString() }} 元
            </span>
            </div>
            <div class="flex justify-between items-center mt-2">
            <span class="text-gray-600">5年后月支出（通胀）</span>
            <span class="text-lg text-orange-500">
                {{ (previewResult.fiveYearMonthlyExpenses || 0).toLocaleString() }} 元
            </span>
            </div>
        </div>
        </Card>

        <!-- 储蓄预览 -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SavingsPreview
            title="可投资资产"
            icon="💎"
            :value="previewResult.totalInvestmentAssets || 0"
            suffix="元"
            :highlight="true"
        />
        <SavingsPreview
            title="FIRE所需资产"
            icon="🎯"
            :value="previewResult.fireRequiredAssets || 0"
            suffix="元"
        />
        <SavingsPreview
            title="5年储蓄预估"
            icon="📈"
            :value="previewResult.fiveYearSavings || 0"
            suffix="元"
        />
        <SavingsPreview
            title="月养老金预估"
            icon="💵"
            :value="(previewResult.totalInvestmentAssets || 0) * 0.032 / 12"
            suffix="元"
        />
        </div>

        <!-- 时间规划 -->
        <Card title="时间规划" icon="⏳">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
            v-model="formData.currentAge"
            label="当前年龄"
            suffix="岁"
            :min="18"
            :max="70"
            />
            <FormInput
            v-model="formData.fireAge"
            label="计划 FIRE 年龄"
            suffix="岁"
            :min="formData.currentAge + 1"
            :max="80"
            />
            <FormInput
            v-model="formData.lifeExpectancy"
            label="预期寿命"
            suffix="岁"
            :min="formData.fireAge + 1"
            :max="100"
            />
        </div>
        </Card>

        <!-- 设置 -->
        <Card title="高级设置" icon="⚙️">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormSelect
            v-model="formData.fireLocation"
            label="FIRE 生活地点"
            :options="fireLocationOptions"
            />
            <FormSelect
            v-model="formData.socialSecurityTopUp"
            label="社保补缴档位"
            :options="socialSecurityTopUpOptions"
            />
            <FormInput
            v-if="formData.socialSecurityTopUp === 'custom'"
            v-model="formData.customTopUpAmount"
            label="自定义补缴金额"
            suffix="元/年"
            :min="10000"
            :max="60000"
            />
            <FormInput
            v-model="formData.expectedReturnRate"
            label="期望投资回报率"
            suffix="%"
            :min="0"
            :max="20"
            :step="0.5"
            />
            <FormInput
            v-model="formData.inflationRate"
            label="通胀率"
            suffix="%"
            :min="0"
            :max="10"
            :step="0.1"
            />
        </div>

        <!-- 社保提示 -->
        <div v-if="needsSocialSecurityTopUp" class="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <div class="flex items-start gap-3">
            <span class="text-2xl">⚠️</span>
            <div>
                <p class="text-amber-700 font-medium">社保补缴建议</p>
                <p class="text-amber-600 text-sm mt-1">
                当前社保缴费年限不足 20 年，建议考虑补缴以确保退休后有基本养老金保障。
                </p>
            </div>
            </div>
        </div>
        </Card>

        <!-- 实时资产走向图 -->
        <RealtimeChart
        :current-assets="previewResult.totalInvestmentAssets || 0"
        :fire-required-assets="previewResult.fireRequiredAssets || 0"
        :current-age="formData.currentAge"
        :fire-age="formData.fireAge"
        :life-expectancy="formData.lifeExpectancy"
        :yearly-savings="previewResult.yearlySavings || 0"
        :expected-return-rate="formData.expectedReturnRate"
        :annual-expenses="previewResult.annualExpenses || 0"
        />

        <!-- 分析按钮 -->
        <div class="flex flex-col sm:flex-row gap-4 justify-center py-6">
        <button
            @click="handleRunAnalysis"
            :disabled="isCalculating"
            class="px-8 py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 disabled:shadow-none disabled:cursor-not-allowed flex items-center justify-center gap-3 cursor-pointer"
        >
            <Calculator v-if="!isCalculating" class="w-5 h-5" />
            <span v-if="isCalculating">分析中... {{ calculationProgress }}%</span>
            <span v-else>开始 FIRE 可行性分析</span>
        </button>

        <button
            @click="handleReset"
            class="px-8 py-4 bg-white hover:bg-gray-50 text-gray-700 font-medium rounded-xl transition-all duration-300 border border-gray-300 shadow-sm hover:shadow cursor-pointer"
        >
            重置
        </button>
        </div>

        <!-- FIRE 分析结果 -->
        <div v-if="showAnalysis && fireResult" class="space-y-6">
        <!-- 核心结果 -->
        <Card title="FIRE 可行性分析" icon="📊">
            <FireResult
            :result="fireResult"
            :fire-type-name="getFireTypeName(fireResult.fireType)"
            :fire-type-description="getFireTypeDescription(fireResult.fireType)"
            />
        </Card>

        <!-- 建议 -->
        <Card title="个性化建议" icon="💡">
            <Suggestions :suggestions="getSuggestions" />
        </Card>
        </div>

        <!-- Footer -->
        <footer class="text-center text-gray-500 text-sm py-8 border-t border-gray-200 mt-12">
        <p>FIRE 计算器 · 基于中国本土化财务规划逻辑</p>
        <p class="mt-1">安全提现率 3.2% · 仅供参考，不构成投资建议</p>
        </footer>
    </main>
</template>