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
  monthlyOther: Array<number>;          // 月其他
  annualCommercialInsurance: number;     // 商业保险年支出

  // 五险一金
  pensionSecurityRate: number;   // 养老保险缴纳比例
  medicalSecurityRate: number;   // 医疗保险缴纳比例
  unemploymentSecurityRate: number;   // 失业保险缴纳比例
  housingFundRate: number;        // 公积金储蓄利率

  
  // 金融参数
  housingFundRatio: number;       // 公积金缴纳比例
  returnRate: number;          // 资产年回报率
  inflationRate: number;       // 通胀率
  currentTime: number;         // 当前月份/年份
}

export interface AssetDepletionPoint {
  time: number;
  netAssets: number,     // 累计净储蓄
  housingFund: number,   // 累计公积金
  totalAssets: number    // 累计总资产（净储蓄+公积金）
}