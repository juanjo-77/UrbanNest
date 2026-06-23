import { useQuery } from '@tanstack/react-query';
import api from '../api/client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useState } from 'react';
import { Download, TrendingUp, Calendar, Building2 } from 'lucide-react';

export default function OwnerDashboard() {
  const [months, setMonths] = useState(6);

  const { data } = useQuery({
    queryKey: ['dashboard', months],
    queryFn: () => api.get('/dashboard', { params: { months } }).then(r => r.data)
  });

  const handleExport = async () => {
    const resp = await api.get('/bookings/export', { responseType: 'blob' });
    const url = URL.createObjectURL(resp.data);
    const a = document.createElement('a');
    a.href = url; a.download = 'reporte-urbannest.xlsx'; a.click();
  };

  if (!data) return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-gray-400">Cargando dashboard...</p>
      </div>
    </div>
  );

  const chartData = data.monthlyRevenue?.map(m => ({
    name: `${String(m.month).padStart(2,'0')}/${m.year}`,
    Ingresos: Number(m.revenue)
  })) || [];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Resumen de tu actividad en UrbanNest</p>
        </div>
        <div className="flex gap-3 items-center">
          <select className="input text-sm w-44" value={months} onChange={e => setMonths(Number(e.target.value))}>
            <option value={3}>Últimos 3 meses</option>
            <option value={6}>Últimos 6 meses</option>
            <option value={12}>Último año</option>
          </select>
          <button onClick={handleExport} className="btn-secondary flex items-center gap-2 text-sm">
            <Download size={16}/> Exportar Excel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-3">
            <p className="text-indigo-200 text-sm font-medium">Ingresos totales</p>
            <TrendingUp size={20} className="text-indigo-300"/>
          </div>
          <p className="text-3xl font-bold">${Number(data.totalRevenue).toLocaleString('es-CO')}</p>
          <p className="text-indigo-300 text-xs mt-1">COP</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-3">
            <p className="text-emerald-200 text-sm font-medium">Reservas confirmadas</p>
            <Calendar size={20} className="text-emerald-300"/>
          </div>
          <p className="text-3xl font-bold">{data.totalBookings}</p>
          <p className="text-emerald-300 text-xs mt-1">en el período</p>
        </div>
        <div className="bg-gradient-to-br from-violet-500 to-violet-700 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-3">
            <p className="text-violet-200 text-sm font-medium">Inmuebles activos</p>
            <Building2 size={20} className="text-violet-300"/>
          </div>
          <p className="text-3xl font-bold">{data.properties?.length || 0}</p>
          <p className="text-violet-300 text-xs mt-1">publicados</p>
        </div>
      </div>

      {chartData.length > 0 ? (
        <div className="card p-6 mb-6">
          <h2 className="font-semibold text-gray-800 mb-5">Ingresos por mes</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6b7280' }}/>
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`}/>
              <Tooltip formatter={v => [`$${Number(v).toLocaleString('es-CO')} COP`, 'Ingresos']}/>
              <Bar dataKey="Ingresos" fill="#4F46E5" radius={[6,6,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="card p-8 mb-6 text-center text-gray-400">
          <p>Aún no hay datos de ingresos para mostrar</p>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">Rendimiento por inmueble</h2>
        </div>
        {data.properties?.length === 0 ? (
          <p className="text-center text-gray-400 py-8">No hay inmuebles activos</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-4 text-left text-gray-500 font-medium">Inmueble</th>
                <th className="p-4 text-center text-gray-500 font-medium">Reservas</th>
                <th className="p-4 text-right text-gray-500 font-medium">Ingresos</th>
              </tr>
            </thead>
            <tbody>
              {data.properties?.map((p, i) => (
                <tr key={p.id} className={`border-t border-gray-50 hover:bg-indigo-50 transition-colors ${i % 2 === 0 ? '' : 'bg-gray-50/50'}`}>
                  <td className="p-4 font-medium text-gray-800">{p.title}</td>
                  <td className="p-4 text-center">
                    <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full text-xs font-medium">
                      {p.totalBookings}
                    </span>
                  </td>
                  <td className="p-4 text-right font-semibold text-emerald-600">
                    ${Number(p.revenue).toLocaleString('es-CO')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
