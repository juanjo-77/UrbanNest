import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Heart } from 'lucide-react';
import { useState } from 'react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function PropertyCard({ property, onWishlistChange }) {
  const [wishlisted, setWishlisted] = useState(property.isWishlisted);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const toggleWishlist = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    setLoading(true);
    try {
      if (wishlisted) { await api.delete(`/wishlist/${property.id}`); setWishlisted(false); }
      else { await api.post(`/wishlist/${property.id}`); setWishlisted(true); }
      onWishlistChange?.();
    } catch {}
    setLoading(false);
  };

  return (
    <Link to={`/properties/${property.id}`} className="card card-nest block group">
      <div className="relative h-48 bg-stone-100">
        {property.mainPhotoUrl
          ? <img src={property.mainPhotoUrl} alt={property.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
          : <div className="w-full h-full flex items-center justify-center text-stone-300 text-4xl">🪺</div>}
        <button onClick={toggleWishlist} disabled={loading}
          className="absolute top-3 right-3 bg-white/90 backdrop-blur rounded-full p-2 shadow hover:scale-110 transition-transform">
          <Heart size={16} className={wishlisted ? 'fill-clay-500 text-clay-500' : 'text-ink-700/40'}/>
        </button>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-ink-900 line-clamp-1">{property.title}</h3>
        <p className="text-sm text-ink-700/50 flex items-center gap-1 mt-1"><MapPin size={13}/> {property.city}</p>
        <p className="mt-2.5 font-display font-semibold text-pine-600">
          ${property.pricePerNight.toLocaleString('es-CO')} <span className="font-sans font-normal text-ink-700/40 text-sm">/ noche</span>
        </p>
      </div>
    </Link>
  );
}
