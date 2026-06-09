import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Plus, X, Loader2 } from 'lucide-react';

const LANGUAGES = [
  'javascript', 'typescript', 'python', 'java', 'go',
  'rust', 'cpp', 'c', 'html', 'css', 'sql', 'shell',
  'ruby', 'php', 'swift', 'kotlin', 'json', 'yaml', 'xml', 'markdown',
];

const EditSnippet = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', code: '', language: 'javascript' });
  const [tags, setTags] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const [newTag, setNewTag] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [snippetRes, tagsRes] = await Promise.all([
          api.get(`/snippets/${id}`),
          api.get('/tags'),
        ]);

        const snippet = snippetRes.data;
        if (user && snippet.authorId !== user.id) {
          navigate(`/snippets/${id}`);
          return;
        }

        setForm({
          title: snippet.title,
          description: snippet.description || '',
          code: snippet.code,
          language: snippet.language,
        });
        setTags(snippet.tags || []);
        setAllTags(tagsRes.data.tags);
      } catch {
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user, navigate]);

  const addTag = (tag) => {
    if (!tags.find((t) => t.id === tag.id)) {
      setTags([...tags, tag]);
    }
  };

  const removeTag = (tagId) => {
    setTags(tags.filter((t) => t.id !== tagId));
  };

  const handleNewTag = () => {
    const name = newTag.trim();
    if (!name) return;
    const existing = allTags.find((t) => t.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      addTag(existing);
    } else {
      setTags([...tags, { id: `new-${Date.now()}`, name, isNew: true }]);
    }
    setNewTag('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const tagIds = tags.filter((t) => !t.isNew).map((t) => t.id);
      const newTags = tags.filter((t) => t.isNew).map((t) => t.name);

      const res = await api.put(`/snippets/${id}`, {
        ...form,
        tagIds,
        newTags,
      });

      navigate(`/snippets/${res.data.id}`);
    } catch (err) {
      setError(err.message || '更新失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold text-dark-800 mb-2">编辑代码片段</h1>
      <p className="text-dark-500 mb-6">修改你的代码片段</p>

      <form onSubmit={handleSubmit} className="card p-6 space-y-5">
        {error && (
          <div className="px-4 py-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-dark-700 mb-1">标题 *</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            className="input-field"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-700 mb-1">描述</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
            className="input-field resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-700 mb-1">编程语言 *</label>
          <select
            value={form.language}
            onChange={(e) => setForm({ ...form, language: e.target.value })}
            className="input-field"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-700 mb-1">代码内容 *</label>
          <textarea
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            rows={12}
            required
            className="input-field resize-y font-mono text-sm leading-relaxed"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-700 mb-1">标签</label>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map((tag) => (
                <span key={tag.id} className="badge-language flex items-center gap-1">
                  {tag.name}
                  <button type="button" onClick={() => removeTag(tag.id)} className="hover:text-red-500">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleNewTag())}
              placeholder="输入标签名，回车添加"
              className="input-field flex-1"
            />
            <button type="button" onClick={handleNewTag} className="btn-secondary gap-1">
              <Plus className="w-4 h-4" />
              添加
            </button>
          </div>
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              <span className="text-xs text-dark-400 mr-1">已有标签：</span>
              {allTags
                .filter((t) => !tags.find((s) => s.id === t.id))
                .slice(0, 10)
                .map((tag) => (
                  <button key={tag.id} type="button" onClick={() => addTag(tag)} className="badge-tag">
                    + {tag.name}
                  </button>
                ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">取消</button>
          <button type="submit" disabled={submitting} className="btn-primary gap-1.5">
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting ? '保存中...' : '保存修改'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditSnippet;
