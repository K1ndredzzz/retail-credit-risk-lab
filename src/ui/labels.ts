import type {
  AssetTag,
  Channel,
  Decision,
  EmploymentStability,
  Occupation,
  Region,
} from "../domain/types";

export const decisionLabel: Record<Decision, string> = {
  Approved: "通过",
  "Reduced Approval": "降额通过",
  "Manual Review": "人工复核",
  Rejected: "拒绝",
};

export const occupationLabel: Record<Occupation, string> = {
  "Civil Service": "公务员/事业单位",
  "State-Owned Enterprise": "国企员工",
  "Large Private Enterprise": "大型民企员工",
  "SME Employee": "中小企业员工",
  "Self-Employed": "个体工商户",
  Freelancer: "自由职业者",
  "Student / Unstable": "学生或无稳定工作",
};

export const stabilityLabel: Record<EmploymentStability, string> = {
  "Very Stable": "非常稳定",
  Stable: "稳定",
  Moderate: "中等",
  Weak: "较弱",
};

export const regionLabel: Record<Region, string> = {
  "Tier 1 Cities": "一线城市",
  "New Tier 1 Cities": "新一线城市",
  "Tier 2 Cities": "二线城市",
  "Tier 3-4 Cities": "三四线城市",
  "County & Others": "县域及其他地区",
};

export const channelLabel: Record<Channel, string> = {
  "Bank App": "银行自有 App",
  Branch: "线下网点",
  "Internet Partner": "合作互联网平台",
  "Third-party Lead": "第三方导流渠道",
  "Existing Customer": "存量客户交叉销售",
};

export const assetTagLabel: Record<AssetTag, string> = {
  "Payroll Verified": "工资流水验证",
  "Housing Asset": "房产/稳定资产",
  "Vehicle Asset": "车辆资产",
  "No Asset Tag": "无资产标签",
};

export function segmentLabel(value: string): string {
  return (
    regionLabel[value as Region] ??
    channelLabel[value as Channel] ??
    occupationLabel[value as Occupation] ??
    value
  );
}
