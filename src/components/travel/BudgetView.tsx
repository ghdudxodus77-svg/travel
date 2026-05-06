import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Plus, Wallet, ShoppingCart, Utensils, Hotel, Car } from 'lucide-react';
import { collection, addDoc, query, onSnapshot, where } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';

const COLORS = ['#141414', '#3b82f6', '#f97316', '#10b981', '#6366f1'];

export default function BudgetView() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newExpense, setNewExpense] = useState({ amount: 0, category: '식비', description: '' });

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(collection(db, 'expenses'), where('userId', '==', auth.currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setExpenses(data);
    });
    return () => unsubscribe();
  }, []);

  const total = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  const chartData = [
    { name: '식비', value: expenses.filter(e => e.category === '식비').reduce((a, c) => a + c.amount, 0) },
    { name: '교통', value: expenses.filter(e => e.category === '교통').reduce((a, c) => a + c.amount, 0) },
    { name: '숙박', value: expenses.filter(e => e.category === '숙박').reduce((a, c) => a + c.amount, 0) },
    { name: '관광', value: expenses.filter(e => e.category === '관광').reduce((a, c) => a + c.amount, 0) },
    { name: '기타', value: expenses.filter(e => e.category === '기타').reduce((a, c) => a + c.amount, 0) },
  ].filter(d => d.value > 0);

  const addExpense = async () => {
    if (newExpense.amount <= 0) return;
    try {
      await addDoc(collection(db, 'expenses'), {
        ...newExpense,
        userId: auth.currentUser?.uid,
        createdAt: new Date()
      });
      setShowAdd(false);
      setNewExpense({ amount: 0, category: '식비', description: '' });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h2 className="text-4xl font-serif mb-2">여행 가계부</h2>
          <p className="text-gray-500">현재까지 지출한 총 금액: <span className="text-black font-bold">{total.toLocaleString()}원</span></p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-[#141414] text-white p-4 rounded-2xl flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-lg"
        >
          <Plus size={20} /> 지출 추가
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {expenses.length === 0 ? (
            <div className="p-20 bg-white rounded-[32px] border border-dashed border-gray-300 text-center text-gray-400">
              지출 내역이 아직 없습니다.
            </div>
          ) : (
            expenses.sort((a,b) => b.createdAt - a.createdAt).map(e => (
              <div key={e.id} className="p-6 bg-white rounded-2xl border border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-[#f5f2ed] rounded-xl text-black">
                    {e.category === '식비' && <Utensils size={20} />}
                    {e.category === '교통' && <Car size={20} />}
                    {e.category === '숙박' && <Hotel size={20} />}
                    {e.category === '관광' && <ShoppingCart size={20} />}
                    {e.category === '기타' && <Wallet size={20} />}
                  </div>
                  <div>
                    <p className="font-bold">{e.description || e.category}</p>
                    <p className="text-xs text-gray-400">{e.category}</p>
                  </div>
                </div>
                <p className="font-serif text-lg">-{e.amount.toLocaleString()}원</p>
              </div>
            ))
          )}
        </div>

        <div className="bg-white p-8 rounded-[32px] border border-gray-100 min-h-[400px]">
          <h3 className="text-lg font-bold mb-6">카테고리별 지출</h3>
          <div className="h-[300px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-300 italic">데이터 부족</div>
            )}
          </div>
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-md rounded-[40px] p-10">
            <h3 className="text-2xl font-serif mb-8 text-center">지출 추가</h3>
            <div className="space-y-6">
              <label className="block">
                <span className="text-sm font-semibold mb-2 block">금액 (원)</span>
                <input 
                  type="number" 
                  value={newExpense.amount}
                  onChange={e => setNewExpense({...newExpense, amount: parseInt(e.target.value) || 0})}
                  className="w-full p-4 rounded-2xl bg-[#f5f2ed] border-none outline-none"
                  autoFocus
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold mb-2 block">카테고리</span>
                <select 
                  value={newExpense.category}
                  onChange={e => setNewExpense({...newExpense, category: e.target.value})}
                  className="w-full p-4 rounded-2xl bg-[#f5f2ed] border-none outline-none"
                >
                  <option>식비</option>
                  <option>교통</option>
                  <option>숙박</option>
                  <option>관광</option>
                  <option>기타</option>
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-semibold mb-2 block">내역</span>
                <input 
                  type="text" 
                  value={newExpense.description}
                  onChange={e => setNewExpense({...newExpense, description: e.target.value})}
                  className="w-full p-4 rounded-2xl bg-[#f5f2ed] border-none outline-none"
                  placeholder="예: 돼지국밥 점심"
                />
              </label>
            </div>
            <div className="flex gap-4 mt-12">
              <button 
                onClick={() => setShowAdd(false)}
                className="flex-1 py-4 rounded-2xl border border-gray-200"
              >
                취소
              </button>
              <button 
                onClick={addExpense}
                className="flex-1 py-4 rounded-2xl bg-black text-white"
              >
                추가하기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
