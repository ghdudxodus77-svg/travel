import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface RecommendationRequest {
  destination: string;
  theme: string;
  style: string;
  durationDays: number;
  budget: string;
}

export const geminiService = {
  async getTravelRecommendations(params: RecommendationRequest) {
    const prompt = `
      대상 국내 여행지: ${params.destination}
      여행 테마: ${params.theme}
      여행 스타일: ${params.style}
      기간: ${params.durationDays}일
      예산 수준: ${params.budget}

      위 정보를 바탕으로 다음을 추천해주세요:
      1. 추천 일정 (날짜별 장소 및 활동)
      2. 추천 맛집 3곳
      3. 현지인들만 아는 숨은 명소 2곳
      4. 여행 팁 및 안전 수칙
      5. 현재 시즌(5월)에 가볼만한 근처 축제나 행사
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          toolConfig: { includeServerSideToolInvocations: true }
        }
      });
      return response.text;
    } catch (error) {
      console.error("Gemini Recommendation Error:", error);
      throw error;
    }
  },

  async getLocalSlangAndTips(city: string) {
    const prompt = `${city} 지역에서 자주 사용되는 방언(사투리)이나 현지인들만 아는 생활 소소한 조언들을 알려주세요. 정감 있는 말투로 알려줘.`;
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text;
  }
};
