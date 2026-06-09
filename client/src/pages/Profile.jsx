import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import SnippetCard from '../components/SnippetCard';
import Pagination from '../components/Pagination';
import { User as UserIcon, Heart, Code2, Calendar, Loader2 } from 'lucide-react';

const Profile = () => {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [snippets, setSnippets] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/users/${id}`, { params: { page, limit: 12 } });
        setProfile(res.data.user);
        setSnippets(res.data.snippets);
        setPagination(res.data.pagination);
      } catch {
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id, page]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-20">
        <p className="text-dark-400 text-lg">用户不存在</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="card p-6 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
            <UserIcon className="w-8 h-8 text-primary-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-dark-800">{profile.username}</h1>
            <p className="text-sm text-dark-400 flex items-center gap-1.5 mt-1">
              <Calendar className="w-3.5 h-3.5" />
              加入于 {new Date(profile.createdAt).toLocaleDateString('zh-CN')}
            </p>
          </div>
        </div>

        <div className="flex gap-6 mt-4 pt-4 border-t border-dark-100">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-primary-500" />
            <div>
              <p className="text-2xl font-bold text-dark-800">{pagination.total || 0}</p>
              <p className="text-xs text-dark-400">代码片段</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-400" />
            <div>
              <p className="text-2xl font-bold text-dark-800">{profile.totalLikes ?? 0}</p>
              <p className="text-xs text-dark-400">收到赞</p>
            </div>
          </div>
        </div>
      </div>

      <h2 className="text-lg font-semibold text-dark-800 mb-4">发布的片段</h2>

      {snippets.length === 0 ? (
        <p className="text-center text-dark-400 py-10">该用户暂未发布片段</p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {snippets.map((snippet) => (
              <SnippetCard key={snippet.id} snippet={snippet} />
            ))}
          </div>
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
};

export default Profile;
