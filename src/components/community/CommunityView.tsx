import { useState, useEffect } from 'react';
import { collection, addDoc, query, onSnapshot, orderBy, limit, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { MessageSquare, Heart, Share2, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ko } from 'date-fns/locale';

export default function CommunityView() {
  const [posts, setPosts] = useState<any[]>([]);
  const [newPost, setNewPost] = useState({ title: '', content: '', destination: '' });
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(20));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPosts(data);
    });
    return () => unsubscribe();
  }, []);

  const handlePost = async () => {
    if (!newPost.title || !newPost.content) return;
    try {
      await addDoc(collection(db, 'posts'), {
        ...newPost,
        authorId: auth.currentUser?.uid,
        authorName: auth.currentUser?.displayName,
        authorPhoto: auth.currentUser?.photoURL,
        likes: 0,
        createdAt: serverTimestamp()
      });
      setNewPost({ title: '', content: '', destination: '' });
      setIsPosting(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="flex justify-between items-center mb-12">
        <div>
          <h2 className="text-4xl font-serif">여행 커뮤니티</h2>
          <p className="text-gray-500">다른 여행자들의 생생한 후기를 확인하세요.</p>
        </div>
        <button 
          onClick={() => setIsPosting(true)}
          className="bg-black text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2"
        >
          <MessageSquare size={18} /> 글쓰기
        </button>
      </div>

      {isPosting && (
        <div className="mb-12 p-8 bg-white rounded-[32px] border border-gray-100 shadow-xl">
          <div className="space-y-4">
            <input 
              type="text" 
              placeholder="제목을 입력하세요" 
              className="w-full text-2xl font-bold border-none outline-none placeholder:text-gray-300"
              value={newPost.title}
              onChange={e => setNewPost({...newPost, title: e.target.value})}
            />
            <input 
              type="text" 
              placeholder="여행지 (예: 제주도)" 
              className="w-full p-3 bg-gray-100 rounded-xl border-none outline-none text-sm"
              value={newPost.destination}
              onChange={e => setNewPost({...newPost, destination: e.target.value})}
            />
            <textarea 
              rows={5}
              placeholder="나만의 여행 꿀팁이나 후기를 공유해주세요..."
              className="w-full border-none outline-none text-lg resize-none placeholder:text-gray-300"
              value={newPost.content}
              onChange={e => setNewPost({...newPost, content: e.target.value})}
            />
          </div>
          <div className="flex gap-4 mt-8">
            <button onClick={() => setIsPosting(false)} className="px-6 py-3 rounded-xl border border-gray-200">취소</button>
            <button onClick={handlePost} className="flex-1 bg-black text-white px-6 py-3 rounded-xl font-bold">포스팅하기</button>
          </div>
        </div>
      )}

      <div className="space-y-8">
        {posts.map(post => (
          <div key={post.id} className="p-8 bg-white rounded-[40px] border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-6">
              <img src={post.authorPhoto} alt="" className="w-10 h-10 rounded-full bg-gray-100" />
              <div>
                <p className="font-bold text-sm">{post.authorName}</p>
                <p className="text-xs text-gray-400">
                  {post.createdAt?.seconds ? formatDistanceToNow(post.createdAt.seconds * 1000, { addSuffix: true, locale: ko }) : '방금 전'}
                </p>
              </div>
              {post.destination && (
                <span className="ml-auto bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-bold">
                  📍 {post.destination}
                </span>
              )}
            </div>
            <h3 className="text-2xl font-bold mb-4">{post.title}</h3>
            <p className="text-gray-600 leading-relaxed mb-8">{post.content}</p>
            <div className="flex items-center gap-6 border-t border-gray-50 pt-6">
              <button className="flex items-center gap-2 text-gray-500 hover:text-red-500 transition-colors">
                <Heart size={18} /> <span className="text-sm font-bold">{post.likes}</span>
              </button>
              <button className="flex items-center gap-2 text-gray-500 hover:text-black transition-colors">
                <MessageSquare size={18} /> <span className="text-sm font-bold">댓글</span>
              </button>
              <button className="flex items-center gap-2 text-gray-500 hover:text-black transition-colors ml-auto">
                <Share2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
