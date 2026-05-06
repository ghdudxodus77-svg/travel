import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, UtensilsCrossed, Calendar, Wallet, Sparkles, Loader2 } from 'lucide-react';
import { geminiService, RecommendationRequest } from '../../services/geminiService';
import ReactMarkdown from 'react-markdown';

export default function AIPlanner() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [params, setParams] = useState<RecommendationRequest>({
    destination: '',
    theme: '힐링',
    style: '여유있게',
    durationDays: 3,
    budget: '중간'
  });

  const handleGenerate = async () => {
    if (!params.destination) return alert('목적지를 입력해주세요.');
    setLoading(true);
    try {
      const res = await geminiService.getTravelRecommendations(params);
      setResult(res || '추천 결과를 가져오지 못했습니다.');
    } catch (error) {
      console.error(error);
      alert('AI 추천 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-black text-white rounded-2xl">
          <Sparkles size={24} />
        </div>
        <div>
          <h2 className="text-3xl font-serif">AI 맞춤 여행 플래너</h2>
          <p className="text-gray-500">당신의 취향을 분석하여 완벽한 여행을 설계합니다.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="space-y-4">
          <label className="block">
            <span className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-2">
              <MapPin size={16} /> 목적지
            </span>
            <input 
              type="text" 
              value={params.destination}
              onChange={e => setParams({...params, destination: e.target.value})}
              placeholder="예: 강릉, 경주, 거제도"
              className="w-full p-4 rounded-2xl bg-white border border-gray-200 focus:border-black outline-none transition-all"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-2">
              <Calendar size={16} /> 여행 기간 (일)
            </span>
            <input 
              type="number" 
              value={params.durationDays}
              onChange={e => setParams({...params, durationDays: parseInt(e.target.value)})}
              className="w-full p-4 rounded-2xl bg-white border border-gray-200 focus:border-black outline-none"
            />
          </label>
        </div>

        <div className="space-y-4">
          <div>
            <span className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-2">
              <UtensilsCrossed size={16} /> 여행 테마
            </span>
            <div className="flex flex-wrap gap-2">
              {['식도락', '힐링', '체험/액티비티', '역사/문화'].map(t => (
                <button 
                  key={t}
                  onClick={() => setParams({...params, theme: t})}
                  className={`px-4 py-2 rounded-full border transition-all ${params.theme === t ? 'bg-black text-white border-black' : 'bg-white text-gray-600 border-gray-200'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-2">
              <Wallet size={16} /> 예산 수준
            </span>
            <select 
              value={params.budget}
              onChange={e => setParams({...params, budget: e.target.value})}
              className="w-full p-4 rounded-2xl bg-white border border-gray-200 outline-none appearance-none"
            >
              <option value="절약형">절약형 (가성비 중심)</option>
              <option value="중간">표준 (평균적인 가격대)</option>
              <option value="럭셔리">럭셔리 (최고의 경험)</option>
            </select>
          </label>
        </div>
      </div>

      <button 
        onClick={handleGenerate}
        disabled={loading}
        className="w-full bg-[#141414] text-white py-6 rounded-3xl text-xl font-bold hover:bg-black/90 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
      >
        {loading ? <><Loader2 className="animate-spin" /> 코스 짜는 중...</> : '나만의 코스 추천받기'}
      </button>

      {result && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 p-8 bg-white rounded-[40px] border border-gray-100 shadow-xl shadow-black/5 markdown-body"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-serif">AI 추천 여행 코스</h3>
            <button className="text-blue-600 font-medium hover:underline">내 일정에 저장</button>
          </div>
          <div className="prose prose-slate max-w-none prose-p:leading-relaxed prose-li:my-1">
            <ReactMarkdown>{result}</ReactMarkdown>
          </div>
        </motion.div>
      )}
    </div>
  );
}
