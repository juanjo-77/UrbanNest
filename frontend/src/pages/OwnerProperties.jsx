import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/client';
import { Plus, Edit, Trash2, Image } from 'lucide-react';

const EMPTY = { title: '', description: '', city: '', address: '', pricePerNight: '', maxGuests: 4, photoUrl: '' };

export default function OwnerProperties() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const { data: properties = [] } = useQuery({
    queryKey: ['owner-properties'],
    queryFn: () => api.get('/properties/owner').then(r => r.data).catch(() => [])
  });

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setMsg('');
    try {
      const payload = {
        title: form.title, description: form.description, city: form.city,
        address: form.address, pricePerNight: Number(form.pricePerNight), maxGuests: Number(form.maxGuests)
      };
      let propertyId = editing;
      if (editing) {
        await api.put(`/properties/${editing}`, payload);
      } else {
        const { data } = await api.post('/properties', payload);
        propertyId = data.id;
      }
      if (form.photoUrl && propertyId) {
        await api.post(`/properties/${propertyId}/photos`, { url: form.photoUrl, isMain: true });
      }
      qc.invalidateQueries(['owner-properties']);
      setShowForm(false); setEditing(null); setForm(EMPTY);
      setMsg('✅ Inmueble guardado correctamente');
    } catch (err) {
      setMsg('❌ Error al guardar: ' + (err.response?.data?.error || err.message));
    }
    setLoading(false);
  };

  const startEdit = (p) => {
    setForm({ title: p.title, description: p.description, city: p.city,
      address: p.address, pricePerNight: p.pricePerNight, maxGuests: p.maxGuests, photoUrl: p.mainPhotoUrl || '' });
    setEditing(p.id); setShowForm(true);
  };

  const f = (k) => ({ value: form[k], onChange: e => setForm({...form, [k]: e.target.value}) });

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Mis Inmuebles</h1>
        <button onClick={() => { setShowForm(true); setEditing(null); setForm(EMPTY); }}
          className="btn-primary flex items-center gap-2"><Plus size={16}/> Publicar inmueble</button>
      </div>

      {msg && <p className="mb-4 text-sm p-3 rounded-lg bg-gray-100">{msg}</p>}

      {showForm && (
        <div className="card p-6 mb-6">
          <h2 className="font-semibold mb-4 text-lg">{editing ? 'Editar' : 'Nuevo'} inmueble</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-gray-700 block mb-1">Título</label>
              <input className="input" {...f('title')} placeholder="Ej: Apartamento moderno en El Poblado" required/>
            </div>
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-gray-700 block mb-1">Descripción</label>
              <textarea className="input" rows={3} {...f('description')} placeholder="Describe el inmueble..." required/>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Ciudad</label>
              <input className="input" {...f('city')} placeholder="Medellín" required/>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Dirección</label>
              <input className="input" {...f('address')} placeholder="Calle 10 #43-25" required/>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Precio por noche (COP)</label>
              <input type="number" className="input" {...f('pricePerNight')} placeholder="150000" required/>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Huéspedes máx.</label>
              <input type="number" className="input" {...f('maxGuests')} required/>
            </div>
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-gray-700 block mb-1 flex items-center gap-1">
                <Image size={14}/> URL de la foto principal
              </label>
              <input className="input" {...f('photoUrl')} placeholder="https://images.unsplash.com/..."/>
              {form.photoUrl && (
                <img src={form.photoUrl} className="mt-2 h-32 rounded-lg object-cover w-full"
                  onError={e => e.target.style.display='none'}/>
              )}
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Guardando...' : 'Guardar inmueble'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setMsg(''); }} className="btn-secondary">Cancelar</button>
            </div>
          </form>
        </div>
      )}

      {properties.length === 0
        ? <div className="text-center py-20">
            <p className="text-gray-400 text-lg mb-2">No has publicado inmuebles aún</p>
            <p className="text-gray-400 text-sm">Haz clic en "Publicar inmueble" para comenzar</p>
          </div>
        : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {properties.map(p => (
              <div key={p.id} className="card">
                <div className="h-40 bg-gray-100">
                  {p.mainPhotoUrl
                    ? <img src={p.mainPhotoUrl} className="w-full h-full object-cover"/>
                    : <div className="w-full h-full flex items-center justify-center text-4xl">🏠</div>}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold mb-1 line-clamp-1">{p.title}</h3>
                  <p className="text-sm text-gray-500 mb-1">{p.city}</p>
                  <p className="font-bold text-indigo-600 mb-3">${p.pricePerNight?.toLocaleString('es-CO')}/noche</p>
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(p)} className="btn-secondary text-sm flex items-center gap-1">
                      <Edit size={13}/> Editar
                    </button>
                    <button onClick={async () => { await api.delete(`/properties/${p.id}`); qc.invalidateQueries(['owner-properties']); }}
                      className="btn-secondary text-sm flex items-center gap-1 text-red-500">
                      <Trash2 size={13}/> Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
      }
    </div>
  );
}
