import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import SnippetCard from '../components/SnippetCard';
import Pagination from '../components/Pagination';
import { Search as SearchIcon, ArrowUpDown, Loader2 } from 'lucide-react';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [snippets, setSnippets] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const q = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page')) || 1;

  useEffect(() => {
    if (!q) return;

    const fetchResults = async () => {
      setLoading(true);
      try {
        const res = await api.get('/snippets/search', {
          params: { q, sort, page, limit: 12 },
        });
        setSnippets(res.data.snippets);
        setPagination(res.data.pagination);
      } catch {
        setSnippets([]);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [q, sort, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) {
      params.set('q', query.trim());
      params.set('sort', sort);
    }
    setSearchParams(params);
  };

  const updateSort = (newSort) => {
    const params = new URLSearchParams(searchParams);
    params.set('sort', newSort);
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
        <h1 className="text-3xl font-bold text-dark-800 mb-2">搜索</h1>
        <p className="text-dark-500">在标题、描述和代码中搜索</p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="输入关键词搜索..."
            className="input-field pl-10"
          />
        </div>
        <button type="submit" className="btn-primary">搜索</button>
      </form>

      {q && (
        <div className="flex items-center gap-3 mb-4">
          <span className="text-sm text-dark-500">
            找到 {pagination.total} 个结果
          </span>
          <div className="flex items-center gap-1 text-sm">
            <ArrowUpDown className="w-3.5 h-3.5 text-dark-400" />
            <button
              onClick={() => updateSort('newest')}
              className={`px-2 py-1 rounded ${sort === 'newest' ? 'text-primary-600 font-medium' : 'text-dark-400 hover:text-dark-600'}`}
            >
              最新
            </button>
            <button
              onClick={() => updateSort('popular')}
              className={`px-2 py-1 rounded ${sort === 'popular' ? 'text-primary-600 font-medium' : 'text-dark-400 hover:text-dark-600'}`}
            >
              最热
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
        </div>
      ) : q && snippets.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-dark-400 text-lg">未找到相关结果</p>
          <p className="text-dark-300 text-sm mt-1">试试其他关键词</p>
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

export default Search;
