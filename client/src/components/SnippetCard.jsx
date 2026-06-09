import { Link } from 'react-router-dom';
import { Heart, MessageCircle, User } from 'lucide-react';

const LANG_COLORS = {
  javascript: '#f7df1e',
  typescript: '#3178c6',
  python: '#3776ab',
  java: '#ed8b00',
  go: '#00add8',
  rust: '#dea584',
  cpp: '#00599c',
  c: '#a8b9cc',
  html: '#e34f26',
  css: '#1572b6',
  sql: '#e38c00',
  shell: '#89e051',
  ruby: '#cc342d',
  php: '#777bb4',
  swift: '#fa7343',
  kotlin: '#7f52ff',
  dart: '#0175c2',
  other: '#94a3b8',
};

const SnippetCard = ({ snippet }) => {
  const langColor = LANG_COLORS[snippet.language?.toLowerCase()] || LANG_COLORS.other;

  return (
    <Link to={`/snippets/${snippet.id}`} className="card group p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-dark-800 group-hover:text-primary-600 transition-colors line-clamp-1">
          {snippet.title}
        </h3>
        <span className="badge-language shrink-0" style={{ backgroundColor: `${langColor}20`, color: langColor }}>
          {snippet.language}
        </span>
      </div>

      {snippet.description && (
        <p className="text-sm text-dark-500 line-clamp-2">{snippet.description}</p>
      )}

      {snippet.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {snippet.tags.slice(0, 4).map((tag) => (
            <span key={tag.id} className="badge-tag">
              {tag.name}
            </span>
          ))}
          {snippet.tags.length > 4 && (
            <span className="badge-tag">+{snippet.tags.length - 4}</span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between mt-auto pt-2 border-t border-dark-50">
        <div className="flex items-center gap-1.5 text-dark-400 text-xs">
          <User className="w-3.5 h-3.5" />
          <span>{snippet.author?.username}</span>
        </div>
        <div className="flex items-center gap-3 text-dark-400 text-xs">
          <span className="flex items-center gap-1">
            <Heart className="w-3.5 h-3.5" />
            {snippet.likeCount ?? 0}
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle className="w-3.5 h-3.5" />
            {snippet.commentCount ?? 0}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default SnippetCard;
