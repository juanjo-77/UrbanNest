import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Heart, Calendar, LogOut, LayoutDashboard, Building, Home, ShieldCheck } from 'lucide-react';

function NestMark({ className = "" }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none">
      <path d="M4 23c0-7.5 5.4-13.5 12-13.5s12 6 12 13.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M7.5 23c0-5.5 3.8-9.5 8.5-9.5s8.5 4 8.5 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.45"/>
      <circle cx="16" cy="20" r="2.8" fill="#E2A33B"/>
    </svg>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navLink = "flex items-center gap-1.5 text-sm font-medium text-ink-700/70 hover:text-pine-600 transition-colors";

  return (
    <nav className="bg-white/90 backdrop-blur-sm border-b border-stone-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/home" className="flex items-center gap-2 text-pine-600">
          <NestMark className="w-8 h-8"/>
          <span className="font-display text-xl font-semibold text-ink-900">Urban<span className="text-pine-600">Nest</span></span>
        </Link>
        <div className="flex items-center gap-5">
          {!user ? (
            <>
              <Link to="/login" className="btn-secondary text-sm py-2">Ingresar</Link>
              <Link to="/register" className="btn-primary text-sm py-2">Registrarse</Link>
            </>
          ) : (
            <>
              {user.role === 'Owner' && (
                <>
                  <Link to="/home" className={navLink}><Home size={16}/> Inicio</Link>
                  <Link to="/dashboard" className={navLink}><LayoutDashboard size={16}/> Dashboard</Link>
                  <Link to="/my-properties" className={navLink}><Building size={16}/> Mis inmuebles</Link>
                </>
              )}
              {user.role === 'Guest' && (
                <>
                  <Link to="/home" className={navLink}><Home size={16}/> Inicio</Link>
                  <Link to="/wishlist" className={navLink}><Heart size={16}/> Favoritos</Link>
                  <Link to="/bookings" className={navLink}><Calendar size={16}/> Reservas</Link>
                  <Link to="/kyc" className={navLink}><ShieldCheck size={16}/> KYC</Link>
                </>
              )}
              <span className="text-sm text-ink-700/50 border-l border-stone-200 pl-4">{user.name}</span>
              <button onClick={() => { logout(); navigate('/home'); }} className="text-ink-700/40 hover:text-clay-600 transition-colors">
                <LogOut size={18}/>
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
