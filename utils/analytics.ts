import { AnalysisResult, MergedDataResult, MergedDataRow, SummaryStats } from '../types';
import { parseCSV } from './csvParser';

// 한국복지패널 데이터의 일반적인 지역 코드 매핑 (7개 권역)
const REGION_MAP: Record<number, string> = {
  1: '서울',
  2: '수도권(인천/경기)',
  3: '부산/경남/울산',
  4: '대구/경북',
  5: '대전/충남',
  6: '강원/충북',
  7: '광주/전남/전북/제주'
};

export const cleanAndMergeData = (welfareCsv: string, jobCodeCsv: string): MergedDataResult => {
  const welfare = parseCSV(welfareCsv);
  const jobCode = parseCSV(jobCodeCsv);

  // Identify column indices
  // Try to find family_member or similar columns
  const familyColIndex = welfare.header.findIndex(h => 
    ['family_member', 'family_size', 'h10_g3', '가구원수'].includes(h.toLowerCase())
  );

  // Try to find region column (usually code_region or h10_g4)
  const regionColIndex = welfare.header.findIndex(h => 
    ['code_region', 'region', 'h10_g4', '지역코드'].includes(h.toLowerCase())
  );

  const wCols = {
    year: welfare.header.indexOf('year'),
    income: welfare.header.indexOf('income'),
    occupation: welfare.header.indexOf('occupation'),
    family_member: familyColIndex,
    region: regionColIndex
  };

  const jCols = {
    occupation: jobCode.header.indexOf('job_code'),
    category: jobCode.header.indexOf('대분류'),
  };

  if (wCols.year === -1 || wCols.income === -1 || wCols.occupation === -1 || jCols.occupation === -1 || jCols.category === -1) {
    throw new Error("업로드된 파일에 필수 컬럼(year, income, occupation)이 누락되었습니다. 파일 형식을 확인해주세요.");
  }

  // Create Job Map
  const jobMap = new Map<number, string>();
  jobCode.data.forEach((row) => {
    const codeStr = row[jCols.occupation].replace(/\D/g, '');
    if (codeStr) {
      jobMap.set(parseInt(codeStr, 10), row[jCols.category]);
    }
  });

  const mergedData: MergedDataRow[] = [];
  let validRecords = 0;

  welfare.data.forEach((row) => {
    const yearStr = row[wCols.year];
    const incomeStr = row[wCols.income];
    const occupationStr = row[wCols.occupation];
    
    // Parse family member if column exists
    let familyMember = 0;
    if (wCols.family_member !== -1 && row[wCols.family_member]) {
      const parsed = parseFloat(row[wCols.family_member]);
      if (!isNaN(parsed)) familyMember = parsed;
    }

    // Parse region if column exists
    let regionName = '기타';
    if (wCols.region !== -1 && row[wCols.region]) {
      const regionCode = parseInt(row[wCols.region], 10);
      if (REGION_MAP[regionCode]) {
        regionName = REGION_MAP[regionCode];
      }
    }

    const year = parseInt(yearStr, 10);
    const income = parseFloat(incomeStr);
    const occupationCodeStr = occupationStr.replace(/\D/g, '');

    // Cleaning conditions
    if (
      !isNaN(year) &&
      year > 0 &&
      !isNaN(income) &&
      income > 0 &&
      occupationCodeStr
    ) {
      const code = parseInt(occupationCodeStr, 10);
      const category = jobMap.get(code);

      if (category) {
        mergedData.push({
          year,
          income,
          occupation_code: code,
          category,
          family_member: familyMember,
          region: regionName
        });
        validRecords++;
      }
    }
  });

  return {
    data: mergedData,
    totalRecords: welfare.data.length,
    validRecords,
  };
};

export const analyzeByGroup = (
  data: MergedDataRow[],
  groupKey: keyof MergedDataRow
): AnalysisResult[] => {
  const groups: Record<string, { totalIncome: number; count: number }> = {};

  data.forEach((item) => {
    const key = String(item[groupKey]);
    if (key === 'undefined' || key === 'null') return;
    
    if (!groups[key]) {
      groups[key] = { totalIncome: 0, count: 0 };
    }
    groups[key].totalIncome += item.income;
    groups[key].count += 1;
  });

  const results = Object.keys(groups).map((key) => ({
    group: key,
    average: groups[key].totalIncome / groups[key].count,
    count: groups[key].count,
  }));

  // Sort logic
  // If keys are numbers (like years), numeric sort. Otherwise string sort.
  // Special handling for region sorting to keep logical order if possible
  const isNumeric = results.every(r => !isNaN(Number(r.group)));
  
  if (isNumeric) {
     results.sort((a, b) => Number(a.group) - Number(b.group));
  } else {
     results.sort((a, b) => (a.group > b.group ? 1 : -1));
  }

  return results;
};

export const calculateSummaryStats = (data: MergedDataRow[], annualStats: AnalysisResult[]): SummaryStats => {
  if (data.length === 0) {
    return {
      avgIncome: 0,
      maxIncome: 0,
      minIncome: 0,
      avgFamilyMember: 0,
      trend: 'stable',
      trendSlope: 0
    };
  }

  // 1. Basic Stats
  let totalIncome = 0;
  let maxIncome = -Infinity;
  let minIncome = Infinity;
  let totalFamily = 0;
  let familyCount = 0;

  data.forEach(d => {
    totalIncome += d.income;
    if (d.income > maxIncome) maxIncome = d.income;
    if (d.income < minIncome) minIncome = d.income;
    
    if (d.family_member && d.family_member > 0) {
      totalFamily += d.family_member;
      familyCount++;
    }
  });

  const avgIncome = totalIncome / data.length;
  const avgFamilyMember = familyCount > 0 ? totalFamily / familyCount : 0;

  // 2. Trend Calculation (Simple Linear Regression on Annual Averages)
  // x = year, y = avg income
  let n = 0;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;
  
  // Sort annualStats by year to be safe, though usually already sorted
  const sortedStats = [...annualStats].sort((a, b) => parseInt(a.group) - parseInt(b.group));

  sortedStats.forEach(stat => {
    const x = parseInt(stat.group); // Year
    const y = stat.average;         // Avg Income
    if (!isNaN(x)) {
      n++;
      sumX += x;
      sumY += y;
      sumXY += (x * y);
      sumXX += (x * x);
    }
  });

  let slope = 0;
  if (n > 1) {
    slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  }

  let trend: 'rising' | 'falling' | 'stable' = 'stable';
  if (slope > 5) trend = 'rising'; // Threshold for "rising" (e.g. > 50,000 KRW per year increase)
  else if (slope < -5) trend = 'falling';

  // 3. Prediction for Next Year
  let nextYear = 0;
  let predictedIncome = 0;
  let predictedGrowthRate = 0;

  if (n > 0) {
    const lastStat = sortedStats[sortedStats.length - 1];
    const lastYear = parseInt(lastStat.group);
    const lastIncome = lastStat.average;
    
    if (!isNaN(lastYear)) {
      nextYear = lastYear + 1;
      // Prediction = Last Year Income + Slope (Growth per year)
      predictedIncome = lastIncome + slope;
      // Growth Rate = (Change / Original) * 100
      predictedGrowthRate = ((predictedIncome - lastIncome) / lastIncome) * 100;
    }
  }

  return {
    avgIncome,
    maxIncome: maxIncome === -Infinity ? 0 : maxIncome,
    minIncome: minIncome === Infinity ? 0 : minIncome,
    avgFamilyMember,
    trend,
    trendSlope: slope,
    nextYear,
    predictedIncome,
    predictedGrowthRate
  };
};
