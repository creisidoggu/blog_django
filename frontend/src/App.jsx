import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import AuthContext from './context/AuthContext';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';

// Configurar la URL base de la API
const API_URL = 'http://localhost:8000/api';

// Componente: Lista de Posts
function PostList() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API_URL}/posts/`)
      .then(response => {
        setPosts(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error al cargar posts:', error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-secondary"></div>
          <p className="mt-3 text-gray-600">Cargando posts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <header className="mb-10 md:mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-primary mb-2">
          Mi Blog
        </h1>
        <p className="text-gray-600 text-sm md:text-base">
          Descubre artículos interesantes y mantente informado
        </p>
      </header>
      
      {posts.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-10 text-center border border-gray-100">
          <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-1">No hay posts todavía</h3>
          <p className="text-gray-500 text-sm">
            Los artículos aparecerán aquí una vez sean publicados
          </p>
        </div>
      ) : (
        <div className="space-y-8 md:space-y-10">
          {posts.map(post => (
            <article 
              key={post.id} 
              className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-all duration-300 border border-gray-100 group"
            >
              {post.image && (
                <Link to={`/post/${post.id}`} className="block overflow-hidden">
                  <img 
                    src={post.image.startsWith('http') ? post.image : `http://localhost:8000${post.image}`} 
                    alt={post.title}
                    className="w-full h-56 md:h-72 lg:h-80 object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>
              )}
              
              <div className="p-6 md:p-8">
                <div className="flex items-center gap-3 text-xs md:text-sm text-gray-500 mb-3">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {post.author.username}
                  </span>
                  <span className="text-gray-300">•</span>
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {new Date(post.created_at).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                
                <h2 className="text-xl md:text-2xl font-bold text-primary mb-3 leading-snug">
                  <Link 
                    to={`/post/${post.id}`}
                    className="hover:text-secondary transition-colors duration-200"
                  >
                    {post.title}
                  </Link>
                </h2>
                
                <p className="text-gray-600 text-sm md:text-base leading-relaxed mb-5 line-clamp-2">
                  {post.content.substring(0, 180).replace(/[#*_`~]/g, '')}...
                </p>
                
                <Link 
                  to={`/post/${post.id}`}
                  className="inline-flex items-center gap-2 text-sm font-medium text-secondary hover:text-blue-700 transition-colors group/link"
                >
                  Leer artículo completo
                  <svg 
                    className="w-4 h-4 transform group-hover/link:translate-x-1 transition-transform" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

// Componente: Detalle de Post
function PostDetail() {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const postId = window.location.pathname.split('/').pop();

  useEffect(() => {
    axios.get(`${API_URL}/posts/${postId}/`)
      .then(response => {
        setPost(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error al cargar el post:', error);
        setLoading(false);
      });
  }, [postId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-secondary"></div>
          <p className="mt-3 text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Post no encontrado</h2>
        <p className="text-gray-600 mb-6">El artículo que buscas no existe o ha sido eliminado</p>
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-secondary hover:text-blue-700 font-medium"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Volver al inicio
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <Link 
        to="/" 
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-secondary mb-8 transition-colors group"
      >
        <svg 
          className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Volver a todos los artículos
      </Link>
      
      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <div className="p-6 md:p-10 lg:p-12">
          <header className="mb-8">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-primary mb-4 leading-tight">
              {post.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="font-medium text-gray-700">{post.author.username}</span>
              </span>
              <span className="text-gray-300">•</span>
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {new Date(post.created_at).toLocaleDateString('es-ES', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
          </header>
          
          {post.image && (
            <div className="mb-8 -mx-6 md:-mx-10 lg:-mx-12">
              <img 
                src={post.image.startsWith('http') ? post.image : `http://localhost:8000${post.image}`} 
                alt={post.title}
                className="w-full max-h-[500px] object-cover"
              />
            </div>
          )}
          
          <div className="prose prose-lg max-w-none prose-headings:text-primary prose-a:text-secondary prose-strong:text-gray-900 prose-code:text-secondary prose-code:bg-gray-100 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-img:rounded-lg">
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
            >
              {post.content}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </article>
  );
}

// Componente Principal
function App() {
  const { user } = useContext(AuthContext);

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-gray-50">
        {/* Navbar */}
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link 
                to="/" 
                className="text-xl md:text-2xl font-bold text-primary hover:text-secondary transition-colors"
              >
                Mi Blog
              </Link>
              
              <div className="flex items-center gap-3 md:gap-4">
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="px-3 md:px-4 py-2 text-sm font-medium text-white bg-secondary rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Dashboard
                    </Link>
                    <span className="text-sm text-gray-600 hidden sm:inline">
                      {user.username}
                    </span>
                  </>
                ) : (
                  <Link
                    to="/login"
                    className="px-3 md:px-4 py-2 text-sm font-medium text-gray-700 hover:text-secondary border border-gray-300 rounded-lg hover:border-secondary transition-colors"
                  >
                    Iniciar Sesión
                  </Link>
                )}
              </div>
            </div>
          </div>
        </nav>
        
        {/* Main Content */}
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<PostList />} />
            <Route path="/post/:id" element={<PostDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:uidb64/:token" element={<ResetPassword />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
        
        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <p className="text-center text-sm text-gray-600">
              © 2025 Mi Blog - Hecho con Django, React y Tailwind CSS
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;