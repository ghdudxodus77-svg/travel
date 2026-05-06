import { useState, useEffect } from 'react';
import { geminiService } from '../../services/geminiService';
import { ShieldCheck, Info, MapPin, Zap, MessageCircle, CloudSun, Wind } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function TipsView() {
  const [city, setCity] = useState('전국');
  const [tips, setTips] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTips();
  }, [city]);

  const fetchTips = async () => {
    setLoading(true);
    try {
      const res = await geminiService.getLocalSlangAndTips(city);
      setTips(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-4xl font-serif mb-12">여행 팁 & 안전 수칙</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {/* Weather & Dust Card */}
        <div className="p-8 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-[40px] shadow-lg">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <CloudSun size={24} /> 실시간 날씨 & 미세먼지
          </h3>
          <div className="flex gap-8">
            <div className="text-center">
              <p className="text-blue-100 text-xs mb-2">현재 온도</p>
              <p className="text-4xl font-serif font-bold">22°C</p>
            </div>
            <div className="w-px h-12 bg-blue-400 opacity-50" />
            <div className="text-center">
              <p className="text-blue-100 text-xs mb-2">미세먼지 농도</p>
              <p className="text-4xl font-serif font-bold">좋음</p>
            </div>
          </div>
          <p className="mt-8 text-sm text-blue-100">오늘 활동하기 매우 쾌적한 날씨입니다. 자외선 차단제를 챙기세요!</p>
        </div>

        {/* Safety Card */}
        <div className="p-8 bg-[#141414] text-white rounded-[40px] shadow-lg">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2 italic">
            <ShieldCheck size={24} className="text-green-400" /> 필수 안전 수칙
          </h3>
          <ul className="space-y-4 text-gray-400 text-sm">
            <li className="flex items-start gap-2">
              <Info size={16} className="mt-0.5" />
              <span>지정된 해수욕장 이외 구역에서의 물놀이는 삼가주세요.</span>
            </li>
            <li className="flex items-start gap-2">
              <Info size={16} className="mt-0.5" />
              <span>산악 지형 방문 시 해가 지기 2시간 전 하산을 권장합니다.</span>
            </li>
            <li className="flex items-start gap-2">
              <Info size={16} className="mt-0.5" />
              <span>112(경찰), 119(소방), 1339(응급상황) 번호를 숙지하세요.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Local Slang & Tips Section */}
      <div className="bg-white p-10 rounded-[40px] border border-gray-100 mb-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h3 className="text-2xl font-serif mb-2">현지인들이 알려주는 꿀팁</h3>
            <p className="text-gray-500">전통적인 표현과 실질적인 방문 팁을 확인하세요.</p>
          </div>
          <select 
            value={city}
            onChange={e => setCity(e.target.value)}
            className="p-3 pr-10 rounded-xl bg-[#f5f2ed] border-none outline-none font-bold appearance-none"
          >
            <option>전국</option>
            <option>서울</option>
            <option>부산</option>
            <option>제주</option>
            <option>경상도</option>
            <option>전라도</option>
            <option>강원도</option>
            <option>충청도</option>
          </select>
        </div>

        {loading ? (
          <div className="h-64 flex items-center justify-center text-gray-400 italic">꿀팁을 가져오는 중...</div>
        ) : (
          <div className="prose prose-slate max-w-none bg-[#f5f2ed]/50 p-8 rounded-3xl">
            <ReactMarkdown>{tips || ''}</ReactMarkdown>
          </div>
        )}
      </div>

      {/* Preparation List */}
      <div className="bg-white p-10 rounded-[40px] border border-gray-100">
        <h3 className="text-2xl font-serif mb-6 flex items-center gap-2">
          <Zap size={24} className="text-yellow-500 fill-yellow-500" /> 여행 준비물 체크리스트
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {['보조배터리', '계절 의류', '세면도구', '상비약', '신분증', '운동화', '우산', '선글라스'].map(item => (
            <div key={item} className="p-4 bg-[#f5f2ed] rounded-2xl flex items-center gap-3">
              <input type="checkbox" className="w-5 h-5 accent-black" />
              <span className="font-medium text-sm">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
