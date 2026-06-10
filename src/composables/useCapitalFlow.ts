import { ref, computed } from 'vue';
import type { CapitalFormData, AssetDepletionPoint } from '@/types/capital';

export const defaultFormData: CapitalFormData = {
  currentSaving: 0,
  housingFundBalance: 0,
  monthlyIncome: 1.2,
  sideIncome: 0,
  otherIncome: 0,
  incomeGrowthRate: 3,
  monthlyRentOrMortgage: 1500,
  monthlyFood: 1200,
  monthlyTransport: 300,
  monthlyHealthCare: 1700,
  monthlyOther: [],
  annualCommercialInsurance: 3803,
  pensionSecurityRate: 8,   // 养老保险缴纳比例
  medicalSecurityRate: 2,   // 医疗保险缴纳比例
  unemploymentSecurityRate: 0.3,   // 失业保险缴纳比例
  housingFundRate: 1.5,   // 公积金储蓄利率
  housingFundRatio: 12,   // 公积金缴纳比例
  returnRate: 4,          // 资产年回报率
  inflationRate: 2,     // 通胀率
  currentTime: new Date().getMonth() + 1    // 当前月份
}

export function useCapitalFlow() { 
  const formData = ref<CapitalFormData>(defaultFormData);
  const monthlyTotalIncome = computed(() => (formData.value.monthlyIncome + formData.value.sideIncome + formData.value.otherIncome));
  const annualTotalIncome = computed(() => (monthlyTotalIncome.value * 12));
  
  const monthlyHousingFund = computed(() => (formData.value.housingFundRatio * 2 * formData.value.monthlyIncome * 100));   // 公司和个人按等比例缴纳公积金
  const annualHousingFund = computed(() => (monthlyHousingFund.value * 12));
  
  const monthlyExpenses = computed(() => (formData.value.monthlyRentOrMortgage + formData.value.monthlyFood + formData.value.monthlyTransport + formData.value.monthlyHealthCare + formData.value.monthlyOther.reduce((sum, val) => sum + val, 0)));
  const annualExpenses = computed(() => (monthlyExpenses.value * 12 + formData.value.annualCommercialInsurance));

  const monthlySocialSecurity = computed(() => ((formData.value.pensionSecurityRate + formData.value.medicalSecurityRate + formData.value.unemploymentSecurityRate) * formData.value.monthlyIncome * 100));
  const annualSocialSecurity = computed(() => (monthlySocialSecurity.value * 12));
  
  const annualTax = computed(() => ((formData.value.monthlyIncome * 12 * 10000 - 60000 - annualHousingFund.value / 2 - annualSocialSecurity.value - 1500 * 12) * 0.03));
  
  const monthlySavings = computed(() => (monthlyTotalIncome.value * 10000 - monthlyExpenses.value - monthlySocialSecurity.value - formData.value.annualCommercialInsurance / 12 + monthlyHousingFund.value / 2 - annualTax.value / 12));
  const yearlySavings = computed(() => (annualTotalIncome.value * 10000 + annualHousingFund.value / 2 - annualExpenses.value - annualSocialSecurity.value - annualTax.value));

  // 月度资产预测
  const futureMonthlySaving = computed(() : AssetDepletionPoint[] => {
    const points: AssetDepletionPoint[] = [];
    let cumulativeAssets = 0;    // 逐月累计资产
    let cumulativeSaving = formData.value.currentSaving * 10000;       // 逐月累计主动储蓄
    let cumulativeHousingFund = formData.value.housingFundBalance * 10000;   // 逐月累计公积金
    let j = 0;
    for (let i = 0; i < 12; i++) {
      cumulativeSaving += monthlyTotalIncome.value * 10000 - monthlyExpenses.value - monthlySocialSecurity.value - formData.value.annualCommercialInsurance / 12 - monthlyHousingFund.value / 2 - annualTax.value / 12;
      cumulativeHousingFund += monthlyHousingFund.value;
      cumulativeAssets = (cumulativeSaving + cumulativeHousingFund) / 10000;

      let currentMonth = new Date().getMonth() + 1
      if (formData.value.currentTime <= 12){
        currentMonth = formData.value.currentTime;
      }

      if (currentMonth + i > 12) {
        j = currentMonth + i - 12;
      }
      else {
        j = currentMonth + i;
      }
      points.push({ time: j, netAssets: cumulativeSaving / 10000, housingFund: cumulativeHousingFund / 10000, totalAssets: cumulativeAssets });
    }

    return points;  
  });

  // 年度资产预测
  const futureYearlySaving = computed(() : AssetDepletionPoint[] => {
    const points: AssetDepletionPoint[] = [];
    let currentYear = new Date().getFullYear();
    let cumulativeAssets = 0;    // 逐年累计资产
    let cumulativeSaving = formData.value.currentSaving * 10000;       // 逐年累计主动储蓄
    let cumulativeHousingFund = formData.value.housingFundBalance * 10000;   // 逐年累计公积金
    for (let i = 0; i < 10; i++) {
      const futureMainlyIncome = formData.value.monthlyIncome * 12 * 10000 * (1 + formData.value.incomeGrowthRate * i / 100);   // 主业收入
      const futureIncome = annualTotalIncome.value * 10000 * (1 + formData.value.incomeGrowthRate * i / 100);   // 年度总收入
      const futureHousingFund = futureMainlyIncome * formData.value.housingFundRatio * 2 / 100;
      const futureTax = (futureMainlyIncome - 60000 - futureHousingFund / 2 - annualSocialSecurity.value - 1500 * 12) * 0.03;
      const yearlyAssets = futureIncome - futureHousingFund / 2 - annualExpenses.value * (1 + formData.value.inflationRate * i / 100) - annualSocialSecurity.value - futureTax;
      if (i === 0){
        cumulativeSaving += yearlyAssets;
        cumulativeHousingFund += futureHousingFund;
        cumulativeAssets = (cumulativeSaving + cumulativeHousingFund) / 10000;
      }
      else {
        cumulativeSaving = yearlyAssets + cumulativeSaving * (1 + formData.value.returnRate / 100);
        cumulativeHousingFund = futureHousingFund + cumulativeHousingFund * (1 + formData.value.housingFundRate / 100);
        cumulativeAssets = (cumulativeSaving + cumulativeHousingFund) / 10000;
      }

      if (formData.value.currentTime > currentYear){
        currentYear = formData.value.currentTime;
      }

      points.push({ time: currentYear + i, netAssets: cumulativeSaving / 10000, housingFund: cumulativeHousingFund / 10000, totalAssets: cumulativeAssets });
    }
    return points;
  })

  return {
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
  };
}