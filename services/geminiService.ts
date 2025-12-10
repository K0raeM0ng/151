import { GoogleGenAI } from "@google/genai";
import { AnalysisResult } from '../types';

export const generateAiInsights = async (
  annualStats: AnalysisResult[],
  occupationStats: AnalysisResult[]
): Promise<string> => {
  // Use process.env.API_KEY directly as per guidelines.
  // We assume the variable is pre-configured and valid.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    다음 소득 데이터를 분석하고 추세와 인사이트를 간결하게 요약해 주세요.
    결과는 마크다운(Markdown) 형식으로 한국어로 작성해 주세요.

    **연도별 소득 추세 (연도, 평균 소득 - 단위: 만원):**
    ${annualStats.map(s => `- ${s.group}: ${Math.round(s.average)}`).join('\n')}

    **직업별 소득 추세 (직업군, 평균 소득 - 단위: 만원):**
    ${occupationStats.map(s => `- ${s.group}: ${Math.round(s.average)}`).join('\n')}

    다음 내용을 포함해 주세요:
    1. 전반적인 추세 분석 (소득이 증가하고 있나요?)
    2. 소득이 가장 높거나 낮은 직업군.
    3. 주목할 만한 특이사항이나 관찰 결과.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "인사이트를 생성하지 못했습니다.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("AI 인사이트 생성에 실패했습니다.");
  }
};