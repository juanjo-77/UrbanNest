import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', lastName: '', email: '', password: '', role: 'Guest' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      login({ name: data.name, role: data.role, userId: data.userId }, data.token);
      navigate(data.role === 'Owner' ? '/dashboard' : '/');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrarse');
    }
    setLoading(false);
  };

  const f = (k) => ({ value: form[k], onChange: e => setForm({...form, [k]: e.target.value}) });

  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="card p-8">
        <h1 className="text-2xl font-bold mb-6 text-center">Crear cuenta</h1>
        {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</p>}
        <form onSubmit={handle} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium text-gray-700 block mb-1">Nombre</label><input className="input" {...f('name')} required/></div>
            <div><label className="text-sm font-medium text-gray-700 block mb-1">Apellido</label><input className="input" {...f('lastName')} required/></div>
          </div>
          <div><label className="text-sm font-medium text-gray-700 block mb-1">Email</label><input className="input" type="email" {...f('email')} required/></div>
          <div><label className="text-sm font-medium text-gray-700 block mb-1">Contraseña</label><input className="input" type="password" {...f('password')} required/></div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Soy...</label>
            <select className="input" {...f('role')}>
              <option value="Guest">Huésped (quiero reservar)</option>
              <option value="Owner">Propietario (quiero publicar)</option>
            </select>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
            {loading ? 'Creando cuenta...' : 'Registrarse'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-4">
          ¿Ya tienes cuenta? <Link to="/login" className="text-indigo-600 font-medium">Ingresa</Link>
        </p>
      </div>
    </div>
  );
}
