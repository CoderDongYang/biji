import { Routes, Route } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import SnippetDetail from './pages/SnippetDetail';
import CreateSnippet from './pages/CreateSnippet';
import EditSnippet from './pages/EditSnippet';
import Search from './pages/Search';
import Profile from './pages/Profile';

const App = () => {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-dark-50">
        <div className="animate-spin w-10 h-10 border-2 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-50">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/search" element={<Search />} />
          <Route path="/snippets/:id" element={<SnippetDetail />} />
          <Route
            path="/snippets/new"
            element={
              <ProtectedRoute>
                <CreateSnippet />
              </ProtectedRoute>
            }
          />
          <Route
            path="/snippets/:id/edit"
            element={
              <ProtectedRoute>
                <EditSnippet />
              </ProtectedRoute>
            }
          />
          <Route path="/users/:id" element={<Profile />} />
        </Routes>
      </main>
    </div>
  );
};

export default App;
