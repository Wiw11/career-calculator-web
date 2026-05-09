export interface CapitalFormData {
  // 资产
  currentSaving: number;        // 当前存款
  housingFundBalance: number;    // 公积金余额

  // 收入
  monthlyIncome: number;         // 主业月收入
  sideIncome: number;            // 副业月收入
  otherIncome: number;           // 其他收入
  incomeGrowthRate: number;     // 年收入增长率

  // 支出
  monthlyRentOrMortgage: number; // 月房租/房贷
  monthlyFood: number;          // 月饮食
  monthlyTransport: number;     // 月交通
  monthlyHealthCare: number;    // 月医疗
  monthlyOther: number;          // 月其他

  // 社保
  annualSocialSecurity: number;   // 年社保缴费金额
  housingFundRate: number;        // 公积金储蓄利率
  housingFundRatio: number;       // 公积金缴纳比例

  // 投资
  returnRate: number;          // 资产年回报率
}

export interface AssetDepletionPoint {
  year: number;
  assets: number;
}