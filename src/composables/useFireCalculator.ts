import { ref, computed } from 'vue';
import type { FireFormData, FireResult, AssetDepletionPoint, FireType } from '@/types/fire';

// 默认表单数据
export const defaultFormData: FireFormData = {
  // 资产盘点
  currentSavings: 50000,
  housingFundBalance: 15000,
  socialSecurityYears: 1,
  propertyValue: 0,
  propertyLoan: 0,
  monthlyRent: 0,
  // 收入
  sideIncome: 0,
  monthlyIncome: 10000,
  incomeGrowthRate: 5,
  // 支出
  monthlyRentOrMortgage: 1500,
  monthlyFood: 1200,
  monthlyTransport: 300,
  monthlySubscription: 600,
  monthlyOther: 1000,
  annualLargeExpense: 20000,
  // 时间规划
  currentAge: 25,
  fireAge: 45,
  lifeExpectancy: 70,
  // 设置
  inflationRate: 2.5,
  expectedReturnRate: 3,
  fireLocation: 'tier2',
  socialSecurityTopUp: 'none',
  customTopUpAmount: 30000,
};

// 常量
const SAFE_WITHDRAWAL_RATE = 0.032; // 安全提现率 3.2%
const PROPERTY_DISCOUNT_RATE = 0.7; // 房产变现折扣率
const SOCIAL_SECURITY_REQUIRED_YEARS = 20;
const DEFAULT_RETURN_RATE = 0.04;

// 各城市等级基础消费
const CITY_BASE_EXPENSES: Record<string, number> = {
  tier1: 8000,    // 一线城市
  tier2: 5000,    // 二线城市
  tier3: 3500,    // 三线城市
  rural: 2500,    // 乡村
};

// 社保补缴档位金额
const SOCIAL_SECURITY_TOP_UP_AMOUNTS: Record<string, number> = {
  none: 0,
  low: 18000,
  medium: 30000,
  high: 48000,
  custom: 0,
};

export function useFireCalculator() {
  const formData = ref<FireFormData>({ ...defaultFormData });
  const isCalculating = ref(false);
  const calculationProgress = ref(0);

  // 计算月总收入
  const monthlyTotalIncome = computed(() => {
    return formData.value.monthlyIncome + formData.value.sideIncome + formData.value.monthlyRent;
  });

  // 计算年总收入
  const annualTotalIncome = computed(() => {
    return monthlyTotalIncome.value * 12;
  });

  // 计算月基础支出
  const monthlyBasicExpenses = computed(() => {
    return (
      formData.value.monthlyRentOrMortgage +
      formData.value.monthlyFood +
      formData.value.monthlyTransport +
      formData.value.monthlySubscription +
      formData.value.monthlyOther
    );
  });

  // 计算月均大额支出
  const monthlyLargeExpense = computed(() => {
    return formData.value.annualLargeExpense / 12;
  });

  // 计算月社保补缴
  const monthlySocialSecurityTopUp = computed(() => {
    const topUpAmount = formData.value.socialSecurityTopUp === 'custom'
      ? formData.value.customTopUpAmount
      : SOCIAL_SECURITY_TOP_UP_AMOUNTS[formData.value.socialSecurityTopUp];
    return topUpAmount / 12;
  });

  // 计算月总支出
  const monthlyTotalExpenses = computed(() => {
    return monthlyBasicExpenses.value + monthlyLargeExpense.value + monthlySocialSecurityTopUp.value;
  });

  // 计算年总支出
  const annualTotalExpenses = computed(() => {
    return monthlyTotalExpenses.value * 12;
  });

  // 计算年储蓄额
  const yearlySavings = computed(() => {
    return annualTotalIncome.value - annualTotalExpenses.value;
  });

  // 计算可投资资产
  const totalInvestmentAssets = computed(() => {
    const propertyNetValue = Math.max(0, formData.value.propertyValue - formData.value.propertyLoan);
    return (
      formData.value.currentSavings +
      formData.value.housingFundBalance +
      propertyNetValue * PROPERTY_DISCOUNT_RATE
    );
  });

  // 计算5年后月支出（含通胀）
  const fiveYearMonthlyExpenses = computed(() => {
    const inflationMultiplier = Math.pow(1 + formData.value.inflationRate / 100, 5);
    return monthlyTotalExpenses.value * inflationMultiplier;
  });

  // 计算5年储蓄预估（含复利）
  const fiveYearSavings = computed(() => {
    if (yearlySavings.value <= 0) return 0;
    const rate = formData.value.expectedReturnRate / 100 || DEFAULT_RETURN_RATE;
    return yearlySavings.value * (Math.pow(1 + rate, 5) - 1) / rate;
  });

  // 计算FIRE所需资产
  const fireRequiredAssets = computed(() => {
    return annualTotalExpenses.value / SAFE_WITHDRAWAL_RATE;
  });

  // 计算资产缺口
  const assetGap = computed(() => {
    return Math.max(0, fireRequiredAssets.value - totalInvestmentAssets.value);
  });

  // 计算达成FIRE所需年限
  const yearsToFire = computed(() => {
    if (assetGap.value <= 0) return 0;
    if (yearlySavings.value <= 0) return Infinity;

    const rate = formData.value.expectedReturnRate / 100 || DEFAULT_RETURN_RATE;
    // 使用对数公式计算复利下达成目标所需年限
    const years = Math.log(1 + (assetGap.value * rate) / yearlySavings.value) / Math.log(1 + rate);
    return Math.ceil(years);
  });

  // 是否需要补缴社保
  const needsSocialSecurityTopUp = computed(() => {
    return formData.value.socialSecurityYears < SOCIAL_SECURITY_REQUIRED_YEARS;
  });

  // 估算月养老金
  const estimatedMonthlyPension = computed(() => {
    const years = Math.max(0, formData.value.socialSecurityYears);
    // 简化计算：基础养老金 = 缴费基数 × 缴费年限 × 1%
    const basePension = 3000 * (years / SOCIAL_SECURITY_REQUIRED_YEARS);
    return Math.round(basePension);
  });

  // 计算被动收入
  const passiveIncome = computed(() => {
    return formData.value.monthlyRent * 12 + estimatedMonthlyPension.value * 12;
  });

  // 被动收入覆盖比
  const passiveIncomeRatio = computed(() => {
    if (annualTotalExpenses.value <= 0) return 100;
    return (passiveIncome.value / annualTotalExpenses.value) * 100;
  });

  // 确定FIRE类型
  const fireType = computed((): FireType => {
    const ratio = totalInvestmentAssets.value / fireRequiredAssets.value;
    const passiveRatio = passiveIncomeRatio.value;

    if (ratio >= 1.5 && passiveRatio >= 80) return 'fat';
    if (ratio >= 1) return 'lean';
    if (ratio >= 0.5 && passiveRatio >= 50) return 'barista';
    if (yearsToFire.value <= formData.value.fireAge - formData.value.currentAge) return 'coast';
    return 'impossible';
  });

  // FIRE成功率
  const fireSuccessRate = computed(() => {
    let baseRate = 50;

    // 资产充足度加成
    const assetRatio = totalInvestmentAssets.value / fireRequiredAssets.value;
    if (assetRatio >= 1.5) baseRate += 30;
    else if (assetRatio >= 1) baseRate += 20;
    else if (assetRatio >= 0.7) baseRate += 10;

    // 被动收入加成
    if (passiveIncomeRatio.value >= 50) baseRate += 15;
    else if (passiveIncomeRatio.value >= 30) baseRate += 10;
    else if (passiveIncomeRatio.value >= 15) baseRate += 5;

    // 社保充足度加成
    if (!needsSocialSecurityTopUp.value) baseRate += 10;

    // 储蓄率加成
    const savingsRate = yearlySavings.value / annualTotalIncome.value;
    if (savingsRate >= 0.5) baseRate += 15;
    else if (savingsRate >= 0.3) baseRate += 10;
    else if (savingsRate >= 0.2) baseRate += 5;

    return Math.min(100, Math.max(0, Math.round(baseRate)));
  });

  // 资产消耗进度数据
  const assetDepletionData = computed((): AssetDepletionPoint[] => {
    const points: AssetDepletionPoint[] = [];
    const returnRate = formData.value.expectedReturnRate / 100 || DEFAULT_RETURN_RATE;
    const inflationMultiplier = 1 + formData.value.inflationRate / 100;

    let currentAssets = totalInvestmentAssets.value;
    const yearsUntilFire = formData.value.fireAge - formData.value.currentAge;
    const yearsUntilDeath = formData.value.lifeExpectancy - formData.value.currentAge;

    // FIRE时的年支出（考虑通胀）
    const fireYearExpenses = annualTotalExpenses.value * Math.pow(inflationMultiplier, yearsUntilFire);

    for (let year = 0; year <= yearsUntilDeath; year++) {
      const age = formData.value.currentAge + year;

      points.push({
        year,
        age,
        assets: Math.max(0, currentAssets),
      });

      // 年底更新资产
      if (year < yearsUntilFire) {
        // FIRE前：资产增长
        currentAssets = currentAssets * (1 + returnRate) + yearlySavings.value;
      } else {
        // FIRE后：资产减少
        const adjustedExpenses = fireYearExpenses * Math.pow(inflationMultiplier, year - yearsUntilFire);
        const netChange = currentAssets * returnRate - adjustedExpenses;
        currentAssets = currentAssets + netChange;
      }

      if (currentAssets <= 0) break;
    }

    return points;
  });

  // 预览结果
  const previewResult = computed((): Partial<FireResult> => ({
    totalInvestmentAssets: totalInvestmentAssets.value,
    fireRequiredAssets: fireRequiredAssets.value,
    monthlyExpenses: monthlyTotalExpenses.value,
    annualExpenses: annualTotalExpenses.value,
    yearlySavings: yearlySavings.value,
    fiveYearSavings: fiveYearSavings.value,
    fiveYearMonthlyExpenses: fiveYearMonthlyExpenses.value,
    needsTopUp: needsSocialSecurityTopUp.value,
    monthlyTopUp: monthlySocialSecurityTopUp.value,
  }));

  // 执行完整FIRE分析
  const runFireAnalysis = async (): Promise<FireResult> => {
    isCalculating.value = true;
    calculationProgress.value = 0;

    // 模拟计算进度
    const progressSteps = [10, 30, 50, 70, 90, 100];
    for (const progress of progressSteps) {
      await new Promise(resolve => setTimeout(resolve, 200));
      calculationProgress.value = progress;
    }

    isCalculating.value = false;

    return {
      totalInvestmentAssets: totalInvestmentAssets.value,
      fireRequiredAssets: fireRequiredAssets.value,
      assetGap: assetGap.value,
      yearsToFire: yearsToFire.value === Infinity ? 999 : yearsToFire.value,
      monthlyPension: estimatedMonthlyPension.value,
      passiveIncomeRatio: passiveIncomeRatio.value,
      yearlySavings: yearlySavings.value,
      fiveYearSavings: fiveYearSavings.value,
      monthlyExpenses: monthlyTotalExpenses.value,
      annualExpenses: annualTotalExpenses.value,
      fiveYearMonthlyExpenses: fiveYearMonthlyExpenses.value,
      needsTopUp: needsSocialSecurityTopUp.value,
      monthlyTopUp: monthlySocialSecurityTopUp.value,
      fireType: fireType.value,
      fireSuccessRate: fireSuccessRate.value,
    };
  };

  // 获取FIRE类型名称
  const getFireTypeName = (type: FireType): string => {
    const names: Record<FireType, string> = {
      fat: 'Fat FIRE（财务独立，提前退休）',
      lean: 'Lean FIRE（节俭型提前退休）',
      barista: 'Barista FIRE（半退休模式）',
      coast: 'Coast FIRE（海岸FIRE）',
      impossible: '暂未达到FIRE条件',
    };
    return names[type];
  };

  // 获取FIRE类型描述
  const getFireTypeDescription = (type: FireType): string => {
    const descriptions: Record<FireType, string> = {
      fat: '你的资产充足，可以过上宽裕的FIRE生活！',
      lean: '你的资产勉强够基本FIRE生活，建议增加储蓄或降低支出。',
      barista: '你可以通过兼职或副业补充收入，实现半退休状态。',
      coast: '你已经积累了一定资产，后期可以靠低风险投资维持。',
      impossible: '需要进一步增加储蓄或调整FIRE计划。',
    };
    return descriptions[type];
  };

  // 获取建议
  const getSuggestions = computed(() => {
    const suggestions: string[] = [];

    if (assetGap.value > 0 && yearsToFire.value !== Infinity) {
      suggestions.push(`建议每年储蓄 ${Math.round(yearlySavings.value / 10000)} 万元，目标在 ${yearsToFire.value} 年后达成FIRE`);
    }

    if (needsSocialSecurityTopUp.value) {
      const yearsNeeded = SOCIAL_SECURITY_REQUIRED_YEARS - formData.value.socialSecurityYears;
      suggestions.push(`建议补缴社保 ${yearsNeeded} 年，以确保退休后有基本养老金保障`);
    }

    if (passiveIncomeRatio.value < 30) {
      suggestions.push('建议发展被动收入来源，如租金、副业等，提高FIRE安全性');
    }

    if (formData.value.fireLocation === 'tier1') {
      suggestions.push('考虑将FIRE地点移至二三线城市，可显著降低生活成本');
    }

    if (yearlySavings.value < annualTotalIncome.value * 0.3) {
      suggestions.push('建议提高储蓄率至30%以上，加快FIRE进度');
    }

    if (suggestions.length === 0) {
      suggestions.push('你的财务状况良好，继续保持！');
    }

    return suggestions;
  });

  return {
    formData,
    isCalculating,
    calculationProgress,
    previewResult,
    assetDepletionData,
    runFireAnalysis,
    getFireTypeName,
    getFireTypeDescription,
    getSuggestions,
    monthlyTotalIncome,
    annualTotalIncome,
    monthlyBasicExpenses,
    monthlyTotalExpenses,
    needsSocialSecurityTopUp,
  };
}
