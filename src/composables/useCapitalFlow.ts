import { ref, computed } from 'vue';
import type { CapitalFormData, AssetDepletionPoint } from '@/types/capital';

export const defaultFormData: CapitalFormData = {
  currentSaving: 0,
  housingFundBalance: 0,
  monthlyIncome: 1.2,
  sideIncome: 0,
  otherIncome: 0,
  incomeGrowthRate: 5,
  monthlyRentOrMortgage: 1500,
  monthlyFood: 1200,
  monthlyTransport: 300,
  monthlyHealthCare: 1700,
  monthlyOther: 0,
  annualSocialSecurity: 15000,
  housingFundRate: 1.5,   // 公积金储蓄利率
  housingFundRatio: 12,   // 公积金缴纳比例
  returnRate: 4          // 资产年回报率
}

const inflationRate = 0.02    // 假设通胀率为2%

export function useCapitalFlow() { 
  const formData = ref<CapitalFormData>(defaultFormData);
  const monthlyTotalIncome = computed(() => (formData.value.monthlyIncome + formData.value.sideIncome + formData.value.otherIncome));
  const annualTotalIncome = computed(() => (monthlyTotalIncome.value * 12));
  
  const monthlyHousingFund = computed(() => (formData.value.housingFundRatio * 2 * formData.value.monthlyIncome * 100));   // 公司和个人按等比例缴纳公积金
  const annualHousingFund = computed(() => (monthlyHousingFund.value * 12));
  
  const monthlyExpenses = computed(() => (formData.value.monthlyRentOrMortgage + formData.value.monthlyFood + formData.value.monthlyTransport + formData.value.monthlyHealthCare + formData.value.monthlyOther));
  const annualExpenses = computed(() => (monthlyExpenses.value * 12));
  
  const annualTax = computed(() => ((annualTotalIncome.value * 10000 - 60000 - annualHousingFund.value / 2 - formData.value.annualSocialSecurity - 1500 * 12) * 0.03));
  
  const yearlySavings = computed(() => (annualTotalIncome.value * 10000 + annualHousingFund.value - annualExpenses.value - formData.value.annualSocialSecurity - annualTax.value));

  // 资产预测
  const futureYearlySaving = computed(() : AssetDepletionPoint[] => {
    const points: AssetDepletionPoint[] = [];
    let currentYear = new Date().getFullYear();
    let cumulativeAssets = 0;    // 逐年累计资产
    let cumulativeSaving = formData.value.currentSaving * 10000;       // 逐年累计主动储蓄
    let cumulativeHousingFund = formData.value.housingFundBalance * 10000;   // 逐年累计公积金
    for (let i = 0; i < 10; i++) {
      const futureIncome = annualTotalIncome.value * 10000 * (1 + formData.value.incomeGrowthRate * i / 100);
      const futureHousingFund = futureIncome * formData.value.housingFundRatio * 2 / 100;
      const futureTax = (futureIncome - 60000 - futureHousingFund / 2 - formData.value.annualSocialSecurity - 1500 * 12) * 0.03;
      const yearlyAssets = futureIncome - annualExpenses.value * (1 + inflationRate * i) - formData.value.annualSocialSecurity - futureTax;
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
      points.push({ year: currentYear + i, assets: cumulativeAssets });
    }
    return points;
  })

  return {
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
  };
}