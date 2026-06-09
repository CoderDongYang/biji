import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Code2, Menu, X, LogOut, Plus, Search, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-dark-100">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-primary-600 hover:text-primary-700 transition-colors">
          <Code2 className="w-7 h-7" />
          <span className="text-xl font-bold tracking-tight">笔记</span>
        </Link>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/search"
            className="flex items-center gap-1.5 px-3 py-1.5 text-dark-500 hover:text-dark-700 hover:bg-dark-50 rounded-lg transition-colors text-sm"
          >
            <Search className="w-4 h-4" />
            搜索
          </Link>

          {user ? (
            <>
              <Link to="/snippets/new" className="btn-primary gap-1.5">
                <Plus className="w-4 h-4" />
                发布
              </Link>
              <Link
                to={`/users/${user.id}`}
                className="flex items-center gap-1.5 px-3 py-1.5 text-dark-500 hover:text-dark-700 hover:bg-dark-50 rounded-lg transition-colors text-sm"
              >
                <User className="w-4 h-4" />
                {user.username}
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 text-dark-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm"
              >
                <LogOut className="w-4 h-4" />
                退出
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">登录</Link>
              <Link to="/register" className="btn-primary">注册</Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 text-dark-500 hover:text-dark-700 rounded-lg"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-dark-100 bg-white px-4 py-3 space-y-2">
          <Link
            to="/search"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-3 py-2 text-dark-600 hover:bg-dark-50 rounded-lg text-sm"
          >
            <Search className="w-4 h-4" />
            搜索
          </Link>
          {user ? (
            <>
              <Link
                to="/snippets/new"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-primary-600 hover:bg-primary-50 rounded-lg text-sm"
              >
                <Plus className="w-4 h-4" />
                发布片段
              </Link>
              <Link
                to={`/users/${user.id}`}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-dark-600 hover:bg-dark-50 rounded-lg text-sm"
              >
                <User className="w-4 h-4" />
                {user.username}
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 w-full px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm"
              >
                <LogOut className="w-4 h-4" />
                退出
              </button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary flex-1">
                登录
              </Link>
              <Link to="/register" onClick={() => setOpen(false)} className="btn-primary flex-1">
                注册
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
