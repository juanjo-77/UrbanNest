import { useQuery } from '@tanstack/react-query';
import api from '../api/client';
import { Calendar } from 'lucide-react';

const STATUS_COLORS = {
  Confirmed: 'bg-green-100 text-green-700',
  Pending: 'bg-yellow-100 text-yellow-700',
  Cancelled: 'bg-red-100 text-red-700'
};

export default function MyBookings() {
  const { data: bookings = [] } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: () => api.get('/bookings/my').then(r => r.data)
  });

  if (bookings.length === 0)
    return <p className="text-center text-gray-400 py-20">No tienes reservas aún.</p>;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold mb-6">Mis Reservas</h1>
      {bookings.map(b => (
        <div key={b.id} className="card p-5">
          <div className="flex items-start justify-between mb-3">
            <h3 className="font-semibold">{b.propertyTitle}</h3>
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[b.status]}`}>{b.status}</span>
          </div>
          <div className="text-sm text-gray-600 space-y-1">
            <p className="flex items-center gap-2"><Calendar size={14}/> Check-in: {new Date(b.checkIn).toLocaleDateString('es-CO')} — 2:00 PM</p>
            <p className="flex items-center gap-2"><Calendar size={14}/> Check-out: {new Date(b.checkOut).toLocaleDateString('es-CO')} — 12:00 PM</p>
          </div>
          <p className="mt-3 font-bold text-indigo-600">${b.totalPrice.toLocaleString('es-CO')} COP</p>
        </div>
      ))}
    </div>
  );
}
