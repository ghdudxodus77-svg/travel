/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Map as MapIcon, 
  Plus, 
  Layout, 
  CreditCard, 
  MessageSquare, 
  Sun, 
  ShieldCheck, 
  Camera, 
  MapPin, 
  UtensilsCrossed, 
  Lightbulb, 
  Menu,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { auth, db } from './lib/firebase';
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User } from 'firebase/auth';

import BudgetView from './components/travel/BudgetView';
import CommunityView from './components/community/CommunityView';
import TipsView from './components/travel/TipsView';
import JournalView from './components/travel/JournalView';
import AIPlanner from './components/travel/AIPlanner';
import TravelMap from './components/travel/TravelMap';

// Types
type Tab = 'plan' | 'itinerary' | 'budget' | 'community' | 'journal' | 'tips';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('plan');
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login Error:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#f5f2ed]">
        <div className="text-center font-serif">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-4xl mb-4"
          >
            Travel Korea
          </motion.div>
          <p className="text-gray-500">여행을 준비하는 중...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#f5f2ed] p-6 text-center">
        <h1 className="text-6xl font-serif mb-4 tracking-tight">Travel Korea</h1>
        <p className="text-xl text-gray-600 mb-12 max-w-md">
          당신의 한국 여행을 완벽하게 계획하세요. AI 추천부터 가계부까지 한 번에.
        </p>
        <button 
          onClick={login}
          className="bg-[#141414] text-white px-12 py-4 rounded-full text-lg font-medium hover:opacity-90 transition-opacity flex items-center gap-3"
        >
          Google로 시작하기
          <ChevronRight size={20} />
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f2ed] text-[#141414] font-sans flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden p-4 bg-white border-b border-[#141414]/10 flex justify-between items-center sticky top-0 z-50">
        <span className="font-serif text-2xl">Travel Korea</span>
        <button className="p-2"><Menu size={24} /></button>
      </header>

      {/* Sidebar Navigation */}
      <nav className="w-full md:w-64 bg-white md:bg-transparent border-b md:border-b-0 md:border-r border-[#141414]/10 p-6 flex-shrink-0">
        <div className="hidden md:block mb-12">
          <h1 className="font-serif text-3xl tracking-tight">Travel Korea</h1>
        </div>
        
        <div className="flex md:flex-col gap-2 overflow-x-auto pb-4 md:pb-0 scrollbar-hide">
          <NavItem icon={<MapIcon size={20} />} label="여행 계획" active={activeTab === 'plan'} onClick={() => setActiveTab('plan')} />
          <NavItem icon={<Layout size={20} />} label="상세 일정" active={activeTab === 'itinerary'} onClick={() => setActiveTab('itinerary')} />
          <NavItem icon={<CreditCard size={20} />} label="여행 가계부" active={activeTab === 'budget'} onClick={() => setActiveTab('budget')} />
          <NavItem icon={<BookOpen size={20} />} label="여행 기록" active={activeTab === 'journal'} onClick={() => setActiveTab('journal')} />
          <NavItem icon={<MessageSquare size={20} />} label="커뮤니티" active={activeTab === 'community'} onClick={() => setActiveTab('community')} />
          <NavItem icon={<Lightbulb size={20} />} label="여행 팁 & 안전" active={activeTab === 'tips'} onClick={() => setActiveTab('tips')} />
        </div>

        <div className="hidden md:block mt-auto pt-12">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/50 backdrop-blur-sm">
            <img src={user.photoURL || ''} alt="" className="w-10 h-10 rounded-full" />
            <div className="truncate">
              <p className="text-sm font-medium truncate">{user.displayName}</p>
              <button onClick={() => auth.signOut()} className="text-xs text-gray-500 hover:text-black">로그아웃</button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-6 md:p-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'plan' && <AIPlanner />}
            {activeTab === 'itinerary' && (
              <div className="space-y-8">
                <h2 className="text-4xl font-serif">나의 상세 일정</h2>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-1 space-y-6">
                    <div className="p-8 bg-white rounded-[32px] border border-gray-100">
                      <h3 className="text-xl font-bold mb-4">부산 2박 3일 여행</h3>
                      <div className="space-y-6 relative pl-6 border-l border-gray-200">
                        <div className="relative">
                          <div className="absolute -left-[33px] bg-blue-500 w-4 h-4 rounded-full border-4 border-white ring-1 ring-gray-200" />
                          <p className="font-bold">해운대 블루라인파크</p>
                          <p className="text-sm text-gray-500">오전 09:30 • 명소</p>
                        </div>
                        <div className="relative">
                          <div className="absolute -left-[33px] bg-orange-500 w-4 h-4 rounded-full border-4 border-white ring-1 ring-gray-200" />
                          <p className="font-bold">밀양순대돼지국밥</p>
                          <p className="text-sm text-gray-500">오후 12:30 • 맛집</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="lg:col-span-2 h-[700px]">
                    <TravelMap locations={[
                      { position: { lat: 35.1587, lng: 129.1604 }, title: '해운대', type: 'place' },
                      { position: { lat: 35.1636, lng: 129.1583 }, title: '돼지국밥', type: 'food' }
                    ]} />
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'budget' && <BudgetView />}
            {activeTab === 'community' && <CommunityView />}
            {activeTab === 'journal' && <JournalView />}
            {activeTab === 'tips' && <TipsView />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all whitespace-nowrap ${
        active ? 'bg-[#141414] text-white' : 'hover:bg-white/50 text-gray-600'
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </button>
  );
}

// Sub-views (Placeholders for now)
function PlanningView() {
  return (
    <div className="max-w-4xl">
      <h2 className="text-4xl font-serif mb-2">새로운 여행 떠나기</h2>
      <p className="text-gray-500 mb-8">가고싶은 장소와 여행 스타일을 선택하세요.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-8 bg-white rounded-[32px] border border-[#141414]/5">
          <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
            <MapPin size={20} className="text-blue-500" />
            목적지 선택
          </h3>
          <input 
            type="text" 
            placeholder="예: 부산, 제주도, 강릉" 
            className="w-full p-4 rounded-2xl bg-[#f5f2ed] border-none focus:ring-2 focus:ring-black outline-none"
          />
        </div>

        <div className="p-8 bg-white rounded-[32px] border border-[#141414]/5">
          <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
            <UtensilsCrossed size={20} className="text-orange-500" />
            여행 테마
          </h3>
          <div className="flex flex-wrap gap-2">
            {['식도락', '힐링', '액티비티', '문화재', '쇼핑'].map(t => (
              <button key={t} className="px-4 py-2 rounded-full border border-gray-200 hover:border-black">{t}</button>
            ))}
          </div>
        </div>

        <div className="p-8 bg-white rounded-[32px] border border-[#141414]/5 md:col-span-2">
          <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
            <Sun size={20} className="text-yellow-500" />
            날씨 및 미세먼지 미리보기
          </h3>
          <div className="flex items-center gap-6 p-4 bg-[#f5f2ed] rounded-2xl">
            <div className="flex items-center gap-2">
              <Sun size={32} />
              <div>
                <p className="text-sm text-gray-500">현재 날씨</p>
                <p className="font-bold">맑음, 22°C</p>
              </div>
            </div>
            <div className="w-px h-10 bg-gray-300" />
            <div>
              <p className="text-sm text-gray-500">미세먼지</p>
              <p className="font-bold text-green-600">좋음</p>
            </div>
          </div>
        </div>
      </div>

      <button className="mt-12 w-full bg-[#141414] text-white py-6 rounded-[24px] text-xl font-medium hover:opacity-90 transition-opacity">
        AI 여행 코스 생성하기
      </button>
    </div>
  );
}

function ItineraryView() {
  return (
    <div>
      <h2 className="text-4xl font-serif mb-8">나의 여행 일정</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {[1, 2, 3].map(day => (
            <div key={day} className="p-6 bg-white rounded-3xl border border-[#141414]/5">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold font-serif">Day {day}</h3>
                <span className="text-sm text-gray-500">2026.05.0{day}</span>
              </div>
              <div className="space-y-6 relative pl-4 border-l-2 border-dashed border-gray-200">
                <div className="relative">
                  <div className="absolute -left-[25px] top-1 w-4 h-4 rounded-full bg-black" />
                  <p className="font-medium">해운대 해수욕장 산책</p>
                  <p className="text-sm text-gray-500">오전 10:00 • 산책, 사진촬영</p>
                </div>
                <div className="relative">
                  <div className="absolute -left-[25px] top-1 w-4 h-4 rounded-full bg-gray-300" />
                  <p className="font-medium">돼지국밥 점심 식사</p>
                  <p className="text-sm text-gray-500">오후 12:30 • 로컬 맛집</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="h-[600px] bg-white rounded-3xl border border-[#141414]/5 overflow-hidden flex items-center justify-center text-gray-400 italic">
          Google Maps Loading...
        </div>
      </div>
    </div>
  );
}

function BudgetView() { return <div>가계부 뷰</div>; }
function CommunityView() { return <div>커뮤니티 뷰</div>; }
function JournalView() { return <div>기록 뷰</div>; }
function TipsView() { return <div>팁 뷰</div>; }
