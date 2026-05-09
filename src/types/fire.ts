export interface FireFormData {
  // 资产盘点
  currentSavings: number;       // 当前存款
  housingFundBalance: number;    // 公积金余额
  socialSecurityYears: number;   // 社保缴费年限
  propertyValue: number;         // 不动产价值
  propertyLoan: number;          // 房贷余额
  monthlyRent: number;           // 月租金收入

  // 收入
  sideIncome: number;            // 副业月收入
  monthlyIncome: number;         // 主业月收入
  incomeGrowthRate: number;     // 年收入增长率

  // 支出
  monthlyRentOrMortgage: number; // 月房租/房贷
  monthlyFood: number;          // 月饮食
  monthlyTransport: number;     // 月交通
  monthlySubscription: number; // 月订阅/娱乐
  monthlyOther: number;        // 月其他
  annualLargeExpense: number;   // 年度大额支出

  // 时间规划
  currentAge: number;           // 当前年龄
  fireAge: number;              // 计划FIRE年龄
  lifeExpectancy: number;       // 预期寿命

  // 设置
  inflationRate: number;        // 通胀率
  expectedReturnRate: number;  // 期望投资回报率
  fireLocation: FireLocation;   // FIRE生活地点
  socialSecurityTopUp: SocialSecurityTopUp; // 社保补缴档位
  customTopUpAmount: number;   // 自定义补缴金额  1243/月
}

export type FireLocation = 'tier1' | 'tier2' | 'tier3' | 'rural';
export type SocialSecurityTopUp = 'none' | 'low' | 'medium' | 'high' | 'custom';

export interface FireResult {
  // 核心指标
  totalInvestmentAssets: number;      // 可投资资产
  fireRequiredAssets: number;         // FIRE所需资产
  assetGap: number;                   // 资产缺口
  yearsToFire: number;                // 达成FIRE所需年限
  monthlyPension: number;             // 月养老金预估
  passiveIncomeRatio: number;         // 被动收入覆盖比

  // 5年储蓄预估
  yearlySavings: number;              // 年储蓄额
  fiveYearSavings: number;           // 5年储蓄预估

  // 支出
  monthlyExpenses: number;           // 月总支出
  annualExpenses: number;            // 年总支出
  fiveYearMonthlyExpenses: number;   // 5年后月支出

  // 社保
  needsTopUp: boolean;               // 是否需要补缴
  monthlyTopUp: number;              // 月补缴金额

  // FIRE类型
  fireType: FireType;
  fireSuccessRate: number;           // FIRE成功率
}

export type FireType = 'fat' | 'lean' | 'barista' | 'coast' | 'impossible';

export interface AssetDepletionPoint {
  year: number;
  age: number;
  assets: number;
}
