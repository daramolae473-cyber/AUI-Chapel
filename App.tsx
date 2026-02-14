
import React, { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { User, UserCadre, Announcement, Payment, Notification } from './types';
import { Icons, COLORS } from './constants';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminPanel from './pages/AdminPanel';
import MassIntention from './pages/MassIntention';
import Payments from './pages/Payments';
import Profile from './pages/Profile';
import Announcements from './pages/Announcements';
import PublicHome from './pages/PublicHome';

// Contexts
interface AuthContextType {
  user: User | null;
  login: (email: string, pass: string) => Promise<boolean>;
  logout: () => void;
  register: (userData: Partial<User>) => void;
  updateUser: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

const calculateAge = (birthday: string) => {
  if (!birthday) return null;
  const birthDate = new Date(birthday);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  // Initialize from LocalStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('chapel_user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const login = async (email: string, pass: string): Promise<boolean> => {
    const mockUsers: User[] = JSON.parse(localStorage.getItem('chapel_users_list') || '[]');
    const found = mockUsers.find(u => u.email === email);
    
    if (found || email === 'admin@chapel.org' || email === 'super@chapel.org') {
      const u: User = found || {
        id: '1',
        email,
        fullName: email.split('@')[0].toUpperCase(),
        phoneNumber: '0800000000',
        cadre: email.includes('super') ? UserCadre.SUPER_ADMIN : UserCadre.ADMIN
      };
      setUser(u);
      localStorage.setItem('chapel_user', JSON.stringify(u));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('chapel_user');
  };

  const register = (userData: Partial<User>) => {
    const newUser = { ...userData, id: Date.now().toString() } as User;
    const users = JSON.parse(localStorage.getItem('chapel_users_list') || '[]');
    localStorage.setItem('chapel_users_list', JSON.stringify([...users, newUser]));
    setUser(newUser);
    localStorage.setItem('chapel_user', JSON.stringify(newUser));
  };

  const updateUser = (data: Partial<User>) => {
    if (!user) return;
    const updatedUser = { ...user, ...data };
    setUser(updatedUser);
    localStorage.setItem('chapel_user', JSON.stringify(updatedUser));
    const users = JSON.parse(localStorage.getItem('chapel_users_list') || '[]');
    const updatedUsers = users.map((u: User) => u.id === user.id ? updatedUser : u);
    localStorage.setItem('chapel_users_list', JSON.stringify(updatedUsers));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, updateUser }}>
      <Router>
        <AppLayout />
      </Router>
    </AuthContext.Provider>
  );
};

const AppLayout: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  
  // Routes that should NOT have the sidebar
  const publicRoutes = ['/', '/login', '/register'];
  const isPublicPage = publicRoutes.includes(location.pathname);

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {user && !isPublicPage && <Sidebar />}
      <main className="flex-1 bg-slate-50 overflow-y-auto">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<PublicHome />} />
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
          
          {/* Protected Routes */}
          <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/admin/*" element={user?.cadre === UserCadre.ADMIN || user?.cadre === UserCadre.SUPER_ADMIN ? <AdminPanel /> : <Navigate to="/dashboard" />} />
          <Route path="/mass-intention" element={user ? <MassIntention /> : <Navigate to="/login" />} />
          <Route path="/payments" element={user ? <Payments /> : <Navigate to="/login" />} />
          <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" />} />
          <Route path="/announcements" element={user ? <Announcements /> : <Navigate to="/login" />} />
        </Routes>
      </main>
    </div>
  );
};

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [accentColor, setAccentColor] = useState('#d97706'); // Default Amber
  const [siteName, setSiteName] = useState('Chapel Portal');

  useEffect(() => {
    setIsMobileMenuOpen(false);
    const theme = localStorage.getItem('chapel_login_theme');
    const storedSiteName = localStorage.getItem('chapel_site_name');
    if (theme) setAccentColor(theme);
    if (storedSiteName) setSiteName(storedSiteName);
  }, [location.pathname]);

  const navItems = [
    { label: 'Public Home', path: '/', icon: <Icons.Globe /> },
    { label: 'Dashboard', path: '/dashboard', icon: <Icons.Church /> },
    { label: 'Mass Intentions', path: '/mass-intention', icon: <Icons.BookOpen /> },
    { label: 'Payments', path: '/payments', icon: <Icons.Wallet /> },
    { label: 'Announcements', path: '/announcements', icon: <Icons.Bell /> },
    { label: 'Profile', path: '/profile', icon: <Icons.Settings /> },
  ];

  if (user?.cadre === UserCadre.ADMIN || user?.cadre === UserCadre.SUPER_ADMIN) {
    navItems.push({ label: 'Admin Panel', path: '/admin', icon: <Icons.Users /> });
  }

  const userAge = user?.birthday ? calculateAge(user.birthday) : null;

  return (
    <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col sticky top-0 md:h-screen z-40 shadow-2xl">
      <div className="p-6 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold serif text-amber-400 leading-tight">{siteName}</h2>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Mary Mother of the Church</p>
        </div>
        <div className="flex items-center gap-3 md:hidden">
          <button 
            onClick={() => { logout(); navigate('/login'); }} 
            className="p-2 bg-red-500/10 text-red-500 rounded-lg border border-red-500/20"
            title="Log Out Now"
          >
            <Icons.LogOut />
          </button>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-400 hover:text-white">
            {isMobileMenuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            )}
          </button>
        </div>
      </div>

      <div className={`${isMobileMenuOpen ? 'flex' : 'hidden'} md:flex flex-col flex-1`}>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 p-3 rounded-lg transition-all font-medium ${
                location.pathname === item.path 
                  ? 'bg-amber-500/10 text-amber-400 border-l-4 shadow-sm' 
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
              style={location.pathname === item.path ? { borderColor: accentColor } : {}}
            >
              <div className={location.pathname === item.path ? 'text-amber-400' : 'text-slate-500'}>
                {item.icon}
              </div>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-3 p-3 mb-4 rounded-xl bg-slate-800/50">
            {user?.profilePhoto ? (
              <img src={user.profilePhoto} alt="Profile" className="w-10 h-10 rounded-full object-cover border-2 shadow-sm" style={{ borderColor: accentColor }} />
            ) : (
              <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-slate-900 shadow-sm" style={{ backgroundColor: accentColor }}>
                {user?.fullName?.charAt(0)}
              </div>
            )}
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate leading-tight">{user?.fullName}</p>
              <p className="text-[10px] text-slate-500 truncate capitalize tracking-wider font-bold">
                {user?.cadre.toLowerCase()} {userAge !== null ? `• ${userAge}Y` : ''}
              </p>
            </div>
          </div>
          <button 
            onClick={() => { logout(); navigate('/login'); }} 
            className="w-full flex items-center justify-center gap-3 p-3 rounded-xl bg-red-600 text-white hover:bg-red-700 transition-all font-bold text-sm shadow-lg shadow-red-900/40"
          >
            <Icons.LogOut />
            <span>Sign Out of Portal</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default App;
