import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import SnippetCard from '../components/SnippetCard';
import Pagination from '../components/Pagination';
import { Filter, Loader2 } from 'lucide-react';

const LANGUAGES = [
  'javascript', 'typescript', 'python', 'java', 'go',
  'rust', 'cpp', 'c', 'html', 'css', 'sql', 'shell',
  'ruby', 'php', 'swift', 'kotlin',
];

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [snippets, setSnippets] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);

  const page = parseInt(searchParams.get('page')) || 1;
  const language = searchParams.get('language') || '';
  const tag = searchParams.get('tag') || '';

  useEffect(() => {
    api.get('/tags').then((res) => setTags(res.data.tags)).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchSnippets = async () => {
      setLoading(true);
      try {
        const params = { page, limit: 12 };
        if (language) params.language = language;
        if (tag) params.tag = tag;

        const res = await api.get('/snippets', { params });
        setSnippets(res.data.snippets);
        setPagination(res.data.pagination);
      } catch {
        setSnippets([]);
      } finally {
        setLoading(false);
      }
    };
    fetchSnippets();
  }, [page, language, tag]);

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete('page');
    setSearchParams(params);
  };

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', newPage);
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-dark-800 mb-2">代码片段</h1>
        <p className="text-dark-500">发现、分享和学习代码片段</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-6 p-4 bg-white rounded-xl border border-dark-100">
        <Filter className="w-4 h-4 text-dark-400" />
        <select
          value={language}
          onChange={(e) => updateFilter('language', e.target.value)}
          className="input-field w-auto min-w-[140px]"
        >
          <option value="">所有语言</option>
          {LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>{lang}</option>
          ))}
        </select>

        <select
          value={tag}
          onChange={(e) => updateFilter('tag', e.target.value)}
          className="input-field w-auto min-w-[140px]"
        >
          <option value="">所有标签</option>
          {tags.map((t) => (
            <option key={t.id} value={t.name}>{t.name}</option>
          ))}
        </select>

        {(language || tag) && (
          <button
            onClick={() => {
              setSearchParams({});
            }}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            清除筛选
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
        </div>
      ) : snippets.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-dark-400 text-lg">暂无代码片段</p>
          <p className="text-dark-300 text-sm mt-1">成为第一个发布者吧！</p>
        </div>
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
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
};

export default Home;
