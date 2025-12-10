import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { AnalysisResult, MergedDataRow } from '../types';

interface ChartProps {
  data: AnalysisResult[];
  title: string;
  dataKey: string;
  color: string;
  type: 'bar' | 'line';
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-gray-200 shadow-lg rounded-lg">
        <p className="font-semibold text-gray-800">{label}</p>
        <p className="text-sm text-blue-600">
          평균: {Math.round(payload[0].value).toLocaleString()} 만원
        </p>
        <p className="text-xs text-gray-500">
          표본 수: {payload[0].payload.count}
        </p>
      </div>
    );
  }
  return null;
};

export const IncomeChart: React.FC<ChartProps> = ({ data, title, dataKey, color, type }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full">
      <h3 className="text-lg font-bold text-gray-800 mb-4">{title}</h3>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {type === 'bar' ? (
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="group" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="average" name="평균 소득 (만원)" fill={color} radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="group" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line type="monotone" dataKey="average" name="평균 소득 (만원)" stroke={color} strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1', '#14b8a6'];

export const DistributionPieChart: React.FC<{ data: AnalysisResult[]; title: string }> = ({ data, title }) => {
  // 1% 미만 항목을 '기타'로 그룹화
  const processedData = useMemo(() => {
    const total = data.reduce((sum, item) => sum + item.count, 0);
    const threshold = total * 0.01; // 1%

    const mainGroups: AnalysisResult[] = [];
    let otherCount = 0;

    data.forEach(item => {
      if (item.count >= threshold) {
        mainGroups.push(item);
      } else {
        otherCount += item.count;
      }
    });

    // 정렬 (큰 순서대로)
    mainGroups.sort((a, b) => b.count - a.count);

    if (otherCount > 0) {
      mainGroups.push({
        group: '기타',
        count: otherCount,
        average: 0 // 기타 그룹의 평균은 0 또는 별도 계산 필요하지만 파이차트에서는 count만 주로 사용
      });
    }

    return mainGroups;
  }, [data]);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full">
      <h3 className="text-lg font-bold text-gray-800 mb-4">{title}</h3>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={processedData}
              cx="50%"
              cy="50%"
              labelLine={true}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="count"
              nameKey="group"
            >
              {processedData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value: number) => [`${value.toLocaleString()}명`, '표본 수']}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const IncomeDensityChart: React.FC<{ data: MergedDataRow[]; title: string }> = ({ data, title }) => {
  // 소득 분포 데이터 생성 (히스토그램/밀도 근사)
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const incomes = data.map(d => d.income);
    const maxIncome = Math.max(...incomes);
    // 이상치 제거를 위해 상위 1% 정도는 제외하고 차트를 그릴 수도 있지만, 여기서는 전체 범위를 50개 구간으로 나눕니다.
    // 시각적 편의를 위해 maxIncome을 너무 큰 이상치가 아닌 적절한 상한선(예: 20000만원)으로 제한하거나 동적으로 계산
    const effectiveMax = Math.min(maxIncome, 20000); 
    const binCount = 40;
    const binSize = effectiveMax / binCount;

    const bins = Array.from({ length: binCount }, (_, i) => ({
      rangeStart: Math.floor(i * binSize),
      rangeEnd: Math.floor((i + 1) * binSize),
      rangeLabel: `${Math.floor(i * binSize / 1000)}천~${Math.floor((i + 1) * binSize / 1000)}천`, // 축약 라벨
      count: 0
    }));

    data.forEach(row => {
      if (row.income < effectiveMax) {
        const binIndex = Math.floor(row.income / binSize);
        if (bins[binIndex]) {
          bins[binIndex].count += 1;
        }
      }
    });

    return bins;
  }, [data]);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full">
      <h3 className="text-lg font-bold text-gray-800 mb-4">{title}</h3>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="rangeStart" 
              tickFormatter={(val) => `${val}`}
              label={{ value: '소득 (만원)', position: 'insideBottom', offset: -10 }}
              tick={{ fontSize: 11 }}
            />
            <YAxis 
              label={{ value: '빈도 (명)', angle: -90, position: 'insideLeft' }}
              tick={{ fontSize: 11 }}
            />
            <Tooltip 
              labelFormatter={(label, payload) => {
                 if(payload && payload[0]) return `소득 구간: ${payload[0].payload.rangeStart} ~ ${payload[0].payload.rangeEnd} 만원`;
                 return label;
              }}
              formatter={(value: number) => [`${value}명`, '인원']}
            />
            <Area 
              type="monotone" 
              dataKey="count" 
              stroke="#8884d8" 
              fill="#8884d8" 
              fillOpacity={0.6} 
              name="인원 분포"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
