import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Send, User } from 'lucide-react';

const CommentList = ({ snippetId, comments: initialComments }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState(initialComments || []);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setSubmitting(true);
    setError('');
    try {
      const res = await api.post(`/snippets/${snippetId}/comments`, { content: content.trim() });
      setComments([res.data.comment, ...comments]);
      setContent('');
    } catch (err) {
      setError(err.message || '评论失败');
    } finally {
      setSubmitting(false);
    }
  };

  const renderContent = (text) => {
    const codeRegex = /`([^`]+)`/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }
      parts.push(
        <code key={match.index} className="px-1.5 py-0.5 bg-dark-100 text-primary-700 rounded text-xs font-mono">
          {match[1]}
        </code>
      );
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }

    return parts;
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-dark-800">评论</h3>

      {user && (
        <form onSubmit={handleSubmit} className="space-y-2">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="写下你的评论... 可以用 `代码` 包裹代码片段"
            rows={3}
            className="input-field resize-none"
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button type="submit" disabled={submitting || !content.trim()} className="btn-primary gap-1.5">
            <Send className="w-4 h-4" />
            {submitting ? '发送中...' : '发送'}
          </button>
        </form>
      )}

      {!user && (
        <p className="text-sm text-dark-400 py-2">
          请 <a href="/login" className="text-primary-600 hover:underline">登录</a> 后发表评论
        </p>
      )}

      {comments.length === 0 ? (
        <p className="text-sm text-dark-400 py-4 text-center">暂无评论</p>
      ) : (
        <div className="divide-y divide-dark-100">
          {comments.map((comment) => (
            <div key={comment.id} className="py-3">
              <div className="flex items-center gap-2 mb-1.5">
                <User className="w-4 h-4 text-dark-400" />
                <span className="text-sm font-medium text-dark-700">{comment.author?.username}</span>
                <span className="text-xs text-dark-400">
                  {new Date(comment.createdAt).toLocaleDateString('zh-CN')}
                </span>
              </div>
              <p className="text-sm text-dark-600 leading-relaxed">{renderContent(comment.content)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentList;
