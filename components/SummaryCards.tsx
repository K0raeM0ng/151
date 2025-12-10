import React from 'react';
import { SummaryStats } from '../types';

interface SummaryCardsProps {
  stats: SummaryStats;
}

const SummaryCards: React.FC<SummaryCardsProps> = ({ stats }) => {
  const getTrendIcon = () => {
    if (stats.trend === 'rising') {
      return (
        <div className="flex items-center text-red-500 bg-red-50 px-2 py-1 rounded-full">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
          <span className="text-xs font-bold">상승 추세</span>
        </div>
      );
    } else if (stats.trend === 'falling') {
      return (
        <div className="flex items-center text-blue-500 bg-blue-50 px-2 py-1 rounded-full">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" /></svg>
          <span className="text-xs font-bold">하락 추세</span>
        </div>
      );
    } else {
      return (
        <div className="flex items-center text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" /></svg>
          <span className="text-xs font-bold">보합세</span>
        </div>
      );
    }
  };

  const getTrendDescription = () => {
    if (stats.trend === 'rising') return "소득이 전반적으로 증가하고 있습니다.";
    if (stats.trend === 'falling') return "소득이 전반적으로 감소하고 있습니다.";
    return "소득 변동폭이 크지 않습니다.";
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
      {/* 1. 평균 소득 */}
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-gray-500 text-sm font-medium">전체 평균 연봉</h3>
          <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
        </div>
        <p className="text-2xl font-bold text-gray-800">{Math.round(stats.avgIncome).toLocaleString()}<span className="text-sm text-gray-500 ml-1">만원</span></p>
      </div>

      {/* 2. 최고 소득 */}
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
         <div className="flex justify-between items-start mb-2">
          <h3 className="text-gray-500 text-sm font-medium">최고 소득</h3>
          <div className="p-2 bg-green-50 rounded-lg text-green-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 11l7-7 7 7M5 19l7-7 7 7" /></svg>
          </div>
        </div>
        <p className="text-2xl font-bold text-gray-800">{Math.round(stats.maxIncome).toLocaleString()}<span className="text-sm text-gray-500 ml-1">만원</span></p>
      </div>

       {/* 3. 최저 소득 */}
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
         <div className="flex justify-between items-start mb-2">
          <h3 className="text-gray-500 text-sm font-medium">최저 소득</h3>
          <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 13l-7 7-7-7m14-8l-7 7-7-7" /></svg>
          </div>
        </div>
        <p className="text-2xl font-bold text-gray-800">{Math.round(stats.minIncome).toLocaleString()}<span className="text-sm text-gray-500 ml-1">만원</span></p>
      </div>

      {/* 4. 평균 가구원 수 */}
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
         <div className="flex justify-between items-start mb-2">
          <h3 className="text-gray-500 text-sm font-medium">평균 가구원 수</h3>
          <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
          </div>
        </div>
        <p className="text-2xl font-bold text-gray-800">
            {stats.avgFamilyMember > 0 ? stats.avgFamilyMember.toFixed(1) : '-'}
            <span className="text-sm text-gray-500 ml-1">명</span>
        </p>
      </div>

       {/* 5. 추세 예측 */}
       <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-gray-50">
         <div className="flex justify-between items-start mb-2">
          <h3 className="text-gray-500 text-sm font-medium">향후 전망</h3>
          {getTrendIcon()}
        </div>
        <p className="text-sm font-semibold text-gray-700 mt-2">{getTrendDescription()}</p>
        <p className="text-xs text-gray-400 mt-1">연간 평균 추세 기반</p>
      </div>
    </div>
  );
};

export default SummaryCards;