import React, { useState } from 'react';
import { AnalysisResult, MergedDataRow, SummaryStats } from '../types';
import { IncomeChart, DistributionPieChart, IncomeDensityChart } from './Charts';
import KoreaMapChart from './KoreaMapChart';
import SummaryCards from './SummaryCards';
import { generateAiInsights } from '../services/geminiService';
import Markdown from 'react-markdown';

interface AnalysisResultsProps {
  annualData: AnalysisResult[];
  occupationData: AnalysisResult[];
  regionData?: AnalysisResult[]; // Optional for backward compatibility but effectively required now
  rawData: MergedDataRow[];
  summaryStats: SummaryStats;
}

const AnalysisResults: React.FC<AnalysisResultsProps> = ({ annualData, occupationData, regionData, rawData, summaryStats }) => {
  const [activeTab, setActiveTab] = useState<'charts' | 'regions' | 'tables'>('charts');
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  const handleAiAnalysis = async () => {
    setIsLoadingAi(true);
    try {
      const insight = await generateAiInsights(annualData, occupationData);
      setAiInsight(insight);
    } catch (error) {
      setAiInsight("인사이트 생성 오류. API 키를 확인해주세요.");
    } finally {
      setIsLoadingAi(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="border-b pb-4">
         <h2 className="text-2xl font-bold text-gray-800 mb-2">📊 분석 결과 리포트</h2>
         <p className="text-gray-500 text-sm">데이터를 기반으로 추출된 주요 통계 및 시각화 결과입니다.</p>
      </div>

      {/* Summary Cards Section */}
      <SummaryCards stats={summaryStats} />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
        <h3 className="text-xl font-bold text-gray-800">
            {activeTab === 'charts' && '차트 대시보드'}
            {activeTab === 'regions' && '지역 대시보드'}
            {activeTab === 'tables' && '상세 데이터'}
        </h3>
        <div className="flex bg-gray-100 p-1 rounded-lg self-stretch sm:self-auto">
          <button
            onClick={() => setActiveTab('charts')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'charts' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            차트
          </button>
          <button
            onClick={() => setActiveTab('regions')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'regions' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            지역
          </button>
          <button
            onClick={() => setActiveTab('tables')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'tables' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            데이터 표
          </button>
        </div>
      </div>

      {activeTab === 'charts' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <IncomeChart 
            data={annualData} 
            title="연도별 평균 소득 추세" 
            dataKey="average" 
            color="#3b82f6" 
            type="line" 
          />
           <IncomeChart 
            data={occupationData} 
            title="직업별 평균 소득" 
            dataKey="average" 
            color="#10b981" 
            type="bar" 
          />
          <DistributionPieChart
            data={occupationData}
            title="직업군별 표본 분포"
          />
          <IncomeDensityChart
            data={rawData}
            title="전체 소득 분포 (밀도 그래프)"
          />
        </div>
      )}

      {activeTab === 'regions' && regionData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
             <KoreaMapChart 
                data={regionData}
                title="지역별 평균 소득 지도 (밀도 맵)"
             />
             <div className="space-y-6">
                <IncomeChart 
                    data={regionData} 
                    title="지역별 평균 소득 순위" 
                    dataKey="average" 
                    color="#8b5cf6" 
                    type="bar" 
                />
                <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                    <h4 className="font-bold text-blue-900 mb-2">💡 지역 분석 팁</h4>
                    <p className="text-sm text-blue-700 leading-relaxed">
                        지도의 색상이 진할수록 평균 소득이 높음을 의미합니다. 
                        수도권과 지방 광역시의 소득 격차를 확인해보세요. 
                        특정 지역에 고소득 직군이 몰려있는지 확인하려면 데이터 표 탭을 활용할 수 있습니다.
                    </p>
                </div>
             </div>
        </div>
      )}

      {activeTab === 'tables' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TableCard title="연도별 소득 통계" data={annualData} />
          <TableCard title="직업별 소득 통계" data={occupationData} />
          {regionData && <TableCard title="지역별 소득 통계" data={regionData} />}
        </div>
      )}

      {/* AI Section */}
      <div className="mt-12 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-8 border border-indigo-100">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h3 className="text-xl font-bold text-indigo-900">✨ AI 인사이트</h3>
            <p className="text-indigo-600/80 text-sm mt-1">Gemini AI를 사용하여 이 추세에 대한 요약을 생성하세요.</p>
          </div>
          <button
            onClick={handleAiAnalysis}
            disabled={isLoadingAi || !!aiInsight}
            className={`px-6 py-3 rounded-lg font-semibold shadow-md transition-all flex items-center ${
              isLoadingAi || aiInsight
                ? 'bg-indigo-200 text-indigo-400 cursor-not-allowed'
                : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-lg'
            }`}
          >
            {isLoadingAi ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                분석 중...
              </>
            ) : aiInsight ? (
              '분석 완료'
            ) : (
              'AI 리포트 생성'
            )}
          </button>
        </div>

        {aiInsight && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-indigo-100 prose prose-indigo max-w-none">
            <Markdown>{aiInsight}</Markdown>
          </div>
        )}
      </div>
    </div>
  );
};

const TableCard: React.FC<{ title: string; data: AnalysisResult[] }> = ({ title, data }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden h-full">
    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
      <h3 className="font-bold text-gray-700">{title}</h3>
    </div>
    <div className="overflow-x-auto max-h-96">
      <table className="w-full text-left text-sm relative">
        <thead className="bg-gray-50 text-gray-500 font-medium sticky top-0">
          <tr>
            <th className="px-6 py-3">구분</th>
            <th className="px-6 py-3">평균 소득 (만원)</th>
            <th className="px-6 py-3">표본 수</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data.map((row, idx) => (
            <tr key={idx} className="hover:bg-gray-50 transition-colors">
              <td className="px-6 py-3 font-medium text-gray-900">{row.group}</td>
              <td className="px-6 py-3 text-blue-600 font-semibold">{Math.round(row.average).toLocaleString()}</td>
              <td className="px-6 py-3 text-gray-500">{row.count.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default AnalysisResults;
