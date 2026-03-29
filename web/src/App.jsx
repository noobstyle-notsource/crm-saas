import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, NavLink, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, KanbanSquare, Bell, FileSpreadsheet,
  ChevronRight, LogOut, Settings, Activity, Shield, Menu, X,
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Contacts from './pages/Contacts';
import Deals from './pages/Deals';
import ActivitiesPage from './pages/ActivitiesPage';
import CsvPage from './pages/CsvPage';
import AuthCallback from './pages/AuthCallback';
import RemindersPage from './pages/RemindersPage';
import AuditLogPage from './pages/AuditLogPage';

const nav = [
  { label: 'Dashboard',   path: '/',           icon: LayoutDashboard },
  { label: 'Contacts',    path: '/contacts',   icon: Users },
  { label: 'Deals',       path: '/deals',      icon: KanbanSquare },
  { label: 'Activities',  path: '/activities', icon: Activity },
  { label: 'Reminders',   path: '/reminders',  icon: Bell },
  { label: 'CSV',         path: '/csv',        icon: FileSpreadsheet },
  { label: 'Audit Log',   path: '/audit',      icon: Shield },
];

function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsMobileOpen(false);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Apply dark mode changes
  useEffect(() => {
    if (darkMode) {
      document.body.classList.remove('light-mode');
    } else {
      document.body.classList.add('light-mode');
    }
  }, [darkMode]);

  // Request notification permission
  useEffect(() => {
    if (notifications && 'Notification' in window) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          console.log('Notifications enabled');
          // Show a test notification
          new Notification('Nexus CRM', {
            body: 'Notifications have been enabled!',
            icon: '/favicon.ico'
          });
        }
      });
    }
  }, [notifications]);
  
  const sidebarContent = (
    <>
      <div className="flex items-center gap-3 px-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-emerald-500/30 shrink-0 animate-pulse-glow">
          <span className="font-black text-white text-xl">N</span>
        </div>
        {!isCollapsed && !isMobile && (
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <p className="font-bold text-white text-sm leading-none">Nexus CRM</p>
            <p className="text-xs text-slate-500 mt-0.5">Multi-tenant SaaS</p>
          </motion.div>
        )}
        {isMobile && (
          <div className="flex-1">
            <p className="font-bold text-white text-sm leading-none">Nexus CRM</p>
          </div>
        )}
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {nav.map(({ label, path, icon: Icon }, index) => (
          <NavLink key={path} to={path} end={path === '/'} onClick={() => isMobile && setIsMobileOpen(false)}>
            {({ isActive }) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 group relative overflow-hidden ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-emerald-400 border border-emerald-500/20 shadow-lg shadow-emerald-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <div className={`p-1.5 rounded-lg transition-all duration-300 ${
                  isActive ? 'bg-emerald-500/20' : 'bg-slate-800/60 group-hover:bg-slate-700/60'
                }`}>
                  <Icon size={16} className={isActive ? 'text-emerald-400' : 'text-slate-500 group-hover:text-slate-300'} />
                </div>
                {(!isCollapsed || isMobile) && <span className="transition-all duration-200">{label}</span>}
                {isActive && !isCollapsed && !isMobile && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="ml-auto"
                  >
                    <ChevronRight size={14} className="text-emerald-400/60" />
                  </motion.div>
                )}
                {isActive && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-teal-500/5 rounded-xl"
                    initial={false}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-800/60 pt-4 flex flex-col gap-1">
        <button 
          onClick={() => {
            console.log('Settings button clicked!');
            setShowSettings(true);
          }}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 text-sm transition-all duration-200 group"
        >
          <div className="p-1.5 rounded-lg bg-slate-800/60 group-hover:bg-slate-700/60 transition-colors">
            <Settings size={16} className="text-slate-500 group-hover:text-slate-300" />
          </div>
          {(!isCollapsed || isMobile) && <span>Settings</span>}
        </button>
        <button
          onClick={() => { localStorage.removeItem('crm_token'); window.location.href = '/login'; }}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/5 text-sm transition-all duration-200 group"
        >
          <div className="p-1.5 rounded-lg bg-slate-800/60 group-hover:bg-red-500/10 transition-colors">
            <LogOut size={16} className="text-slate-500 group-hover:text-red-400" />
          </div>
          {(!isCollapsed || isMobile) && <span>Sign out</span>}
        </button>
      </div>
      
      {/* Collapse toggle button - only on desktop */}
      {!isMobile && (
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-8 w-6 h-6 bg-slate-800 border border-slate-700 rounded-full flex items-center justify-center hover:bg-slate-700 transition-colors"
        >
          <ChevronRight size={12} className={`text-slate-400 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} />
        </button>
      )}
    </>
  );
  
  if (isMobile) {
    return (
      <>
        {/* Mobile menu button */}
        <div className="md:hidden fixed top-4 left-4 z-50">
          <button
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="p-2 rounded-lg bg-slate-800/80 backdrop-blur-md border border-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        
        {/* Mobile sidebar overlay */}
        <AnimatePresence>
          {isMobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40"
                onClick={() => setIsMobileOpen(false)}
              />
              <motion.aside
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                exit={{ x: -300 }}
                transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
                className="fixed left-0 top-0 h-full w-72 glass border-r border-slate-800/60 z-50 py-6 px-4 gap-2"
              >
                {sidebarContent}
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </>
    );
  }
  
  return (
    <>
      <aside className={`min-h-screen flex flex-col glass border-r border-slate-800/60 border-l-0 border-t-0 border-b-0 rounded-none py-6 px-4 gap-2 transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'}`}>
        {sidebarContent}
      </aside>
      
      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center"
            onClick={() => setShowSettings(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
              className="glass-card p-8 max-w-md w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Settings</h2>
                <button
                  onClick={() => setShowSettings(false)}
                  className="p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Application Settings</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-300">Dark Mode</span>
                      <button
                        onClick={() => setDarkMode(!darkMode)}
                        className={`w-12 h-6 rounded-full relative transition-colors ${
                          darkMode ? 'bg-emerald-500' : 'bg-slate-700'
                        }`}
                      >
                        <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                          darkMode ? 'right-0.5' : 'left-0.5'
                        }`}></div>
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-300">Notifications</span>
                      <button
                        onClick={() => setNotifications(!notifications)}
                        className={`w-12 h-6 rounded-full relative transition-colors ${
                          notifications ? 'bg-emerald-500' : 'bg-slate-700'
                        }`}
                      >
                        <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                          notifications ? 'right-0.5' : 'left-0.5'
                        }`}></div>
                      </button>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Account</h3>
                  <div className="space-y-2 text-sm text-slate-400">
                    <p>Role: Admin</p>
                    <p>Tenant: Your Organization</p>
                    <p>Version: 1.0.0</p>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <button 
                    onClick={() => setShowSettings(false)}
                    className="btn-secondary flex-1"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Layout({ children }) {
  const location = useLocation();
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ 
              duration: 0.3, 
              ease: [0.4, 0, 0.2, 1],
              scale: { type: "spring", stiffness: 300, damping: 30 }
            }}
            className="p-4 sm:p-8 min-h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18">
      <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
      <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
      <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
      <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
    </svg>
  );
}

function LoginPage() {
  const navigate = useNavigate();
  const [devLoading, setDevLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const devLogin = async () => {
    setDevLoading(true);
    try {
      const res = await fetch('/api/auth/dev-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'dev@example.com' }),
      });
      const data = await res.json();
      if (data.token) {
        localStorage.setItem('crm_token', data.token);
        navigate('/', { replace: true });
      }
    } catch {
      alert('Dev login алдаа гарлаа');
    } finally {
      setDevLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ 
          duration: 0.5, 
          ease: [0.4, 0, 0.2, 1],
          scale: { type: "spring", stiffness: 300, damping: 25 }
        }}
        className="glass p-12 w-full max-w-md text-center relative overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Background decoration */}
        <motion.div 
          className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5"
          animate={{
            opacity: isHovered ? 1 : 0.5,
          }}
          transition={{ duration: 0.3 }}
        />
        
        <div className="relative z-10">
          <motion.div 
            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600 flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-emerald-500/40"
            animate={{ 
              rotate: [0, 5, -5, 0],
              scale: [1, 1.05, 1]
            }}
            transition={{ 
              duration: 4, 
              repeat: Infinity, 
              ease: "easeInOut"
            }}
          >
            <span className="font-black text-white text-4xl">N</span>
          </motion.div>
          
          <motion.h1 
            className="text-3xl font-bold text-white mb-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Nexus CRM
          </motion.h1>
          
          <motion.p 
            className="text-slate-400 text-sm mb-10"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            Харилцагчийн Удирдлагын Систем
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-4"
          >
            <a
              href="/api/auth/google"
              className="flex items-center justify-center gap-3 w-full bg-white text-gray-800 font-semibold py-4 px-6 rounded-xl hover:bg-gray-50 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 group"
            >
              <GoogleIcon />
              <span className="group-hover:scale-105 transition-transform">Google-ээр нэвтрэх</span>
            </a>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-700"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-4 bg-slate-900/80 text-slate-500">эсвэл</span>
              </div>
            </div>

            <button
              onClick={devLogin}
              disabled={devLoading}
              className="flex items-center justify-center gap-3 w-full bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-300 font-medium py-4 px-6 rounded-xl transition-all duration-300 border border-slate-700 hover:border-slate-600 group"
            >
              {devLoading ? (
                <>
                  <motion.div 
                    className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  />
                  <span>Нэвтэрч байна...</span>
                </>
              ) : (
                <>
                  <span className="group-hover:scale-110 transition-transform">🛠️</span>
                  <span className="group-hover:scale-105 transition-transform">Dev Login (туршилт)</span>
                </>
              )}
            </button>
          </motion.div>

          <motion.div 
            className="flex gap-6 justify-center text-xs text-slate-600 mt-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
              Multi-tenant
            </span>
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
              RBAC
            </span>
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
              Reminder Email
            </span>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('crm_token');
  if (!token) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/"           element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/contacts"   element={<ProtectedRoute><Contacts /></ProtectedRoute>} />
        <Route path="/deals"      element={<ProtectedRoute><Deals /></ProtectedRoute>} />
        <Route path="/activities" element={<ProtectedRoute><ActivitiesPage /></ProtectedRoute>} />
        <Route path="/reminders"  element={<ProtectedRoute><RemindersPage /></ProtectedRoute>} />
        <Route path="/csv"        element={<ProtectedRoute><CsvPage /></ProtectedRoute>} />
        <Route path="/audit"      element={<ProtectedRoute><AuditLogPage /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
