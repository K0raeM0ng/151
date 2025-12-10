import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import AnalysisResults from './components/AnalysisResults';
import { AnalysisResult, MergedDataRow, SummaryStats } from './types';
import { cleanAndMergeData, analyzeByGroup, calculateSummaryStats } from './utils/analytics';

const App: React.FC = () => {
  const [welfareFile, setWelfareFile] = useState<{ content: string; name: string } | null>(null);
  const [jobCodeFile, setJobCodeFile] = useState<{ content: string; name: string } | null>(null);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [annualStats, setAnnualStats] = useState<AnalysisResult[] | null>(null);
  const [occupationStats, setOccupationStats] = useState<AnalysisResult[] | null>(null);
  const [regionStats, setRegionStats] = useState<AnalysisResult[] | null>(null);
  const [rawData, setRawData] = useState<MergedDataRow[] | null>(null);
  const [summaryStats, setSummaryStats] = useState<SummaryStats | null>(null);

  const handleWelfareUpload = (content: string, name: string) => {
    setWelfareFile({ content, name });
    resetAnalysis();
  };

  const handleJobCodeUpload = (content: string, name: string) => {
    setJobCodeFile({ content, name });
    resetAnalysis();
  };

  const resetAnalysis = () => {
    setAnnualStats(null);
    setOccupationStats(null);
    setRegionStats(null);
    setRawData(null);
    setSummaryStats(null);
    setError(null);
  };

  const runAnalysis = async () => {
    if (!welfareFile || !jobCodeFile) return;

    setIsAnalyzing(true);
    setError(null);

    // Artificial delay for better UX (showing loading state)
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      const { data, validRecords } = cleanAndMergeData(welfareFile.content, jobCodeFile.content);
      
      if (validRecords === 0) {
        throw new Error("클리닝 후 유효한 레코드를 찾을 수 없습니다. CSV 데이터 컬럼을 확인해주세요.");
      }

      const annualResults = analyzeByGroup(data, 'year');
      const occupationResults = analyzeByGroup(data, 'category');
      const regionResults = analyzeByGroup(data, 'region'); // 지역별 분석 추가

      const summary = calculateSummaryStats(data, annualResults);

      setRawData(data);
      setAnnualStats(annualResults);
      setOccupationStats(occupationResults);
      setRegionStats(regionResults);
      setSummaryStats(summary);
    } catch (err: any) {
      setError(err.message || "분석 중 예기치 않은 오류가 발생했습니다.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">연간 소득 분석기</h1>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        
        {/* Intro */}
        <div className="text-center mb-10 max-w-2xl mx-auto">
          <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl mb-4">소득 추세 분석</h2>
          <p className="text-lg text-gray-500">
            소득 및 직업 코드 CSV 데이터를 업로드하여 소득 분포에 대한 시각화 및 AI 기반 통찰력을 즉시 생성하세요.
          </p>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-10">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
            <span className="bg-blue-100 text-blue-600 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3">1</span>
            데이터 업로드
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FileUpload 
              label="복지/소득 데이터 (Korea Income and Welfare.csv)" 
              onFileSelect={handleWelfareUpload} 
              status={welfareFile ? 'done' : 'idle'}
              fileName={welfareFile?.name}
            />
            <FileUpload 
              label="직업 코드 매핑 (job_code_translated.xlsx - Sheet1.csv)" 
              onFileSelect={handleJobCodeUpload}
              status={jobCodeFile ? 'done' : 'idle'}
              fileName={jobCodeFile?.name}
            />
          </div>

          <div className="mt-8 flex justify-end">
             <button
              onClick={runAnalysis}
              disabled={!welfareFile || !jobCodeFile || isAnalyzing}
              className={`px-8 py-3 rounded-xl font-semibold text-white shadow-lg transition-all transform hover:-translate-y-0.5 ${
                !welfareFile || !jobCodeFile 
                  ? 'bg-gray-300 cursor-not-allowed shadow-none' 
                  : isAnalyzing 
                    ? 'bg-blue-400 cursor-wait' 
                    : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-200'
              }`}
            >
              {isAnalyzing ? '데이터 처리 중...' : '분석 시작'}
            </button>
          </div>
          
          {error && (
            <div className="mt-6 p-4 bg-red-50 text-red-700 border border-red-200 rounded-lg flex items-start">
               <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
               <span>{error}</span>
            </div>
          )}
        </div>

        {/* Results Section */}
        {(annualStats && occupationStats && rawData && summaryStats) && (
          <AnalysisResults 
            annualData={annualStats} 
            occupationData={occupationStats} 
            regionData={regionStats || undefined}
            rawData={rawData}
            summaryStats={summaryStats}
          />
        )}

      </main>
    </div>
  );
};

export default App;
