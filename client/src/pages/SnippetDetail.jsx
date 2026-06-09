import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import CodeHighlight from '../components/CodeHighlight';
import CommentList from '../components/CommentList';
import { Heart, Trash2, Edit3, User, Calendar, Loader2, ArrowLeft } from 'lucide-react';

const SnippetDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [snippet, setSnippet] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liking, setLiking] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [snippetRes, commentsRes] = await Promise.all([
          api.get(`/snippets/${id}`),
          api.get(`/snippets/${id}/comments`),
        ]);
        setSnippet(snippetRes.data);
        setComments(commentsRes.data.comments);
      } catch (err) {
        setError(err.message || '加载失败');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleLike = async () => {
    if (!user || liking) return;
    setLiking(true);
    try {
      const res = await api.post(`/snippets/${id}/like`);
      setSnippet((prev) => ({
        ...prev,
        isLiked: res.data.liked,
        likeCount: res.data.liked ? prev.likeCount + 1 : prev.likeCount - 1,
      }));
    } catch {
    } finally {
      setLiking(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('确定要删除这个片段吗？此操作不可撤销。')) return;
    try {
      await api.delete(`/snippets/${id}`);
      navigate('/');
    } catch {
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  if (error || !snippet) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-red-500 text-lg">{error || '片段不存在'}</p>
        <Link to="/" className="btn-secondary mt-4 inline-flex gap-1.5">
          <ArrowLeft className="w-4 h-4" />
          返回首页
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-dark-400 hover:text-dark-600 mb-4 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        返回列表
      </Link>

      <div className="card p-6 mb-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h1 className="text-2xl font-bold text-dark-800">{snippet.title}</h1>
          {user && user.id === snippet.authorId && (
            <div className="flex items-center gap-2 shrink-0">
              <Link to={`/snippets/${id}/edit`} className="btn-secondary gap-1.5 text-xs">
                <Edit3 className="w-3.5 h-3.5" />
                编辑
              </Link>
              <button onClick={handleDelete} className="btn-danger gap-1.5 text-xs">
                <Trash2 className="w-3.5 h-3.5" />
                删除
              </button>
            </div>
          )}
        </div>

        {snippet.description && (
          <p className="text-dark-600 mb-4 leading-relaxed">{snippet.description}</p>
        )}

        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="badge-language">{snippet.language}</span>

          {snippet.tags?.map((tag) => (
            <span key={tag.id} className="badge-tag">{tag.name}</span>
          ))}
        </div>

        <div className="flex items-center gap-4 text-sm text-dark-400">
          <span className="flex items-center gap-1.5">
            <User className="w-4 h-4" />
            <Link to={`/users/${snippet.author?.id}`} className="hover:text-primary-600 transition-colors">
              {snippet.author?.username}
            </Link>
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            {new Date(snippet.createdAt).toLocaleDateString('zh-CN', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </span>
        </div>
      </div>

      <div className="mb-6">
        <CodeHighlight code={snippet.code} language={snippet.language} />
      </div>

      <div className="card p-6 mb-6">
        <button
          onClick={handleLike}
          disabled={!user || liking}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
            snippet.isLiked
              ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
              : 'bg-dark-50 text-dark-500 border border-dark-200 hover:bg-dark-100'
          } ${!user ? 'cursor-not-allowed opacity-60' : ''}`}
        >
          <Heart className={`w-4 h-4 ${snippet.isLiked ? 'fill-current' : ''}`} />
          {snippet.likeCount ?? 0} 赞
        </button>
        {!user && (
          <span className="ml-3 text-xs text-dark-400">
            <Link to="/login" className="text-primary-600 hover:underline">登录</Link> 后可点赞
          </span>
        )}
      </div>

      <div className="card p-6">
        <CommentList snippetId={id} comments={comments} />
      </div>
    </div>
  );
};

export default SnippetDetail;
