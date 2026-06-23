import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { MapPin, Users, DollarSign } from 'lucide-react';

export default function PropertyDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { data: property } = useQuery({
    queryKey: ['property', id],
    queryFn: () => api.get(`/properties/${id}`).then(r => r.data)
  });

  if (!property) return <p className="text-center py-20 text-gray-400">Cargando...</p>;

  const nights = checkIn && checkOut
    ? Math.max(0, (new Date(checkOut) - new Date(checkIn)) / 86400000) : 0;

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    setLoading(true); setMsg('');
    try {
      await api.post('/bookings', { propertyId: id, checkInDate: checkIn, checkOutDate: checkOut });
      setMsg('✅ ¡Reserva confirmada! Revisa tu email.');
    } catch (err) {
      const error = err.response?.data?.error || 'Error al reservar';
      if (error.includes('KYC')) {
        setMsg('⚠️ Necesitas verificar tu identidad primero.');
        setTimeout(() => navigate('/kyc'), 2000);
      } else { setMsg(`❌ ${error}`); }
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <div className="h-72 bg-gray-100 rounded-2xl overflow-hidden mb-6">
            {property.mainPhotoUrl
              ? <img src={property.mainPhotoUrl} className="w-full h-full object-cover"/>
              : <div className="w-full h-full flex items-center justify-center text-6xl">🏠</div>}
          </div>
          <h1 className="text-2xl font-bold mb-2">{property.title}</h1>
          <p className="text-gray-500 flex items-center gap-1 mb-4"><MapPin size={16}/> {property.city} — {property.address}</p>
          <div className="flex items-center gap-4 text-sm text-gray-600 mb-6">
            <span className="flex items-center gap-1"><Users size={14}/> Hasta {property.maxGuests} huéspedes</span>
            <span className="flex items-center gap-1"><DollarSign size={14}/> ${property.pricePerNight.toLocaleString('es-CO')}/noche</span>
          </div>
          <p className="text-gray-700 leading-relaxed">{property.description}</p>
          <div className="mt-6 bg-indigo-50 rounded-xl p-4 text-sm text-indigo-800">
            <p className="font-semibold mb-1">📋 Política de horarios</p>
            <p>Check-in: 2:00 PM · Check-out: 12:00 PM</p>
          </div>
        </div>
        <div className="card p-6 h-fit sticky top-24">
          <p className="text-2xl font-bold text-indigo-600 mb-1">${property.pricePerNight.toLocaleString('es-CO')}</p>
          <p className="text-gray-500 text-sm mb-4">por noche</p>
          <form onSubmit={handleBook} className="space-y-3">
            <div><label className="text-xs text-gray-500 font-medium block mb-1">Check-in</label>
              <input type="date" className="input text-sm" value={checkIn} onChange={e => setCheckIn(e.target.value)} required min={new Date().toISOString().split('T')[0]}/></div>
            <div><label className="text-xs text-gray-500 font-medium block mb-1">Check-out</label>
              <input type="date" className="input text-sm" value={checkOut} onChange={e => setCheckOut(e.target.value)} required min={checkIn}/></div>
            {nights > 0 && (
              <div className="bg-gray-50 rounded-lg p-3 text-sm">
                <div className="flex justify-between"><span>{nights} noches</span><span>${(property.pricePerNight * nights).toLocaleString('es-CO')}</span></div>
                <div className="flex justify-between font-bold mt-1 border-t pt-1"><span>Total</span><span>${(property.pricePerNight * nights).toLocaleString('es-CO')}</span></div>
              </div>
            )}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Procesando...' : user ? 'Reservar ahora' : 'Inicia sesión para reservar'}
            </button>
            {msg && <p className="text-sm text-center mt-2">{msg}</p>}
          </form>
        </div>
      </div>
    </div>
  );
}
