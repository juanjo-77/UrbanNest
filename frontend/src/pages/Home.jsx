import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import PropertyCard from '../components/property/PropertyCard';
import { Search, MapPin, Calendar, X } from 'lucide-react';

export default function Home() {
  const { user } = useAuth();
  const [city, setCity] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [filters, setFilters] = useState({});

  const { data: properties = [], refetch } = useQuery({
    queryKey: ['properties', filters],
    queryFn: () => api.get('/properties', { params: filters }).then(r => r.data)
  });

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters({ city: city || undefined, checkIn: checkIn || undefined, checkOut: checkOut || undefined });
  };
  const handleClear = () => { setCity(''); setCheckIn(''); setCheckOut(''); setFilters({}); };
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div>
      <div className="relative bg-pine-900 text-white rounded-[32px] p-10 mb-10 overflow-hidden">
        <svg className="absolute -right-10 -top-10 w-72 h-72 opacity-[0.08]" viewBox="0 0 200 200" fill="none">
          <path d="M10 150c0-60 40-110 90-110s90 50 90 110" stroke="white" strokeWidth="6"/>
          <path d="M40 150c0-40 27-75 60-75s60 35 60 75" stroke="white" strokeWidth="5"/>
        </svg>
        <p className="text-gold-300 font-semibold text-sm tracking-wide uppercase mb-3">
          {user ? `Hola, ${user.name}` : 'Sin registro para explorar'}
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-semibold leading-tight mb-8 max-w-xl">
          Tu próximo <span className="text-gold-400">nido</span> en la ciudad
        </h1>
        <form onSubmit={handleSearch} className="bg-white text-ink-900 rounded-2xl p-4 flex flex-wrap gap-3 items-end relative z-10 shadow-xl">
          <div className="flex-1 min-w-40">
            <label className="text-xs text-ink-700/60 font-semibold flex items-center gap-1 mb-1"><MapPin size={12}/> Ciudad</label>
            <input className="input" placeholder="Medellín, Bogotá..." value={city} onChange={e => setCity(e.target.value)}/>
          </div>
          <div className="flex-1 min-w-36">
            <label className="text-xs text-ink-700/60 font-semibold flex items-center gap-1 mb-1"><Calendar size={12}/> Check-in</label>
            <input type="date" className="input" value={checkIn} onChange={e => setCheckIn(e.target.value)}/>
          </div>
          <div className="flex-1 min-w-36">
            <label className="text-xs text-ink-700/60 font-semibold flex items-center gap-1 mb-1"><Calendar size={12}/> Check-out</label>
            <input type="date" className="input" value={checkOut} onChange={e => setCheckOut(e.target.value)}/>
          </div>
          <button type="submit" className="btn-gold flex items-center gap-2"><Search size={16}/> Buscar</button>
        </form>
      </div>

      <div className="flex items-center justify-between mb-5">
        <p className="text-ink-700/60 text-sm font-medium">
          {properties.length} inmueble{properties.length !== 1 ? 's' : ''} disponible{properties.length !== 1 ? 's' : ''}
        </p>
        {hasFilters && (
          <button onClick={handleClear} className="text-sm text-pine-600 hover:underline flex items-center gap-1 font-medium">
            <X size={13}/> Limpiar filtros
          </button>
        )}
      </div>

      {properties.length === 0
        ? <div className="text-center py-20">
            <p className="text-ink-700/40 text-lg">No se encontraron inmuebles</p>
            <p className="text-ink-700/30 text-sm mt-1">Prueba otra ciudad o fechas distintas</p>
          </div>
        : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map(p => <PropertyCard key={p.id} property={p} onWishlistChange={refetch}/>)}
          </div>
      }
    </div>
  );
}
