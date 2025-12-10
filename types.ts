export interface WelfareRow {
  year: number;
  income: number;
  occupation: string;
  [key: string]: any;
}

export interface JobCodeRow {
  job_code: number;
  category: string; // '대분류'
  [key: string]: any;
}

export interface MergedDataRow {
  year: number;
  income: number;
  occupation_code: number;
  category: string;
  family_member?: number;
  region?: string;
  [key: string]: any;
}

export interface AnalysisResult {
  group: string;
  average: number;
  count: number;
  [key: string]: any;
}

export interface SummaryStats {
  avgIncome: number;
  maxIncome: number;
  minIncome: number;
  avgFamilyMember: number;
  trend: 'rising' | 'falling' | 'stable';
  trendSlope: number;
  nextYear?: number;
  predictedIncome?: number;
  predictedGrowthRate?: number;
}

export interface MergedDataResult {
  data: MergedDataRow[];
  totalRecords: number;
  validRecords: number;
}

export interface CsvFile {
  name: string;
  content: string;
}
