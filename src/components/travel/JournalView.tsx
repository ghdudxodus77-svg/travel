import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { Calendar, MapPin, ChevronRight, Book } from 'lucide-react';

export default function JournalView() {
  const [plans, setPlans] = useState<any[]>([]);

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'travelPlans'), 
      where('ownerId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPlans(data);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-12">
        <div className="p-3 bg-indigo-500 text-white rounded-2xl shadow-lg shadow-indigo-200">
          <Book size={24} />
        </div>
        <div>
          <h2 className="text-4xl font-serif">나의 여행 기록</h2>
          <p className="text-gray-500">지나온 여행과 앞으로의 계획을 한눈에 관리하세요.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {plans.length === 0 ? (
          <div className="md:col-span-2 p-20 bg-white rounded-[40px] border border-dashed border-gray-300 text-center">
            <img 
              src="https://picsum.photos/seed/travel/400/300" 
              alt="Empty" 
              className="w-32 h-32 mx-auto mb-6 rounded-full grayscale opacity-50"
              referrerPolicy="no-referrer"
            />
            <p className="text-gray-400 italic">아직 생성된 여행 계획이 없습니다.</p>
          </div>
        ) : (
          plans.map(plan => (
            <div key={plan.id} className="group bg-white rounded-[32px] border border-gray-100 p-6 hover:shadow-xl transition-all cursor-pointer">
              <div className="h-40 bg-gray-100 rounded-2xl mb-6 overflow-hidden relative">
                <img 
                  src={`https://picsum.photos/seed/${plan.id}/600/400`} 
                  alt={plan.destination} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                  {plan.theme}
                </div>
              </div>
              <h3 className="text-xl font-bold mb-2 flex items-center justify-between">
                {plan.title}
                <ChevronRight size={20} className="text-gray-300 group-hover:text-black transition-colors" />
              </h3>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1"><MapPin size={14} /> {plan.destination}</span>
                <span className="flex items-center gap-1"><Calendar size={14} /> {plan.startDate?.toDate ? plan.startDate.toDate().toLocaleDateString() : '미정'}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
