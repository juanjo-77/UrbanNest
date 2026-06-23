import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/client';
import { Heart } from 'lucide-react';
import PropertyCard from '../components/property/PropertyCard';

export default function Wishlist() {
  const qc = useQueryClient();
  const { data: items = [], isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => api.get('/wishlist').then(r => r.data)
  });

  if (isLoading) return <p className="text-center text-gray-400 py-20">Cargando...</p>;

  const properties = items.filter(i => i.property).map(i => i.property);

  if (properties.length === 0)
    return (
      <div className="text-center py-20">
        <Heart size={48} className="mx-auto text-gray-300 mb-4"/>
        <p className="text-gray-400 text-lg">Tu lista de favoritos está vacía</p>
        <p className="text-gray-400 text-sm mt-1">Toca el ❤️ en cualquier inmueble para guardarlo aquí</p>
      </div>
    );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Mis Favoritos ({properties.length})</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {properties.map(p => (
          <PropertyCard key={p.id} property={p} onWishlistChange={() => qc.invalidateQueries(['wishlist'])}/>
        ))}
      </div>
    </div>
  );
}
