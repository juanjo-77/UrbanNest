import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      login({ name: data.name, role: data.role, userId: data.userId }, data.token);
      navigate(data.role === 'Owner' ? '/dashboard' : '/');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al ingresar');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-md mx-auto mt-16">
      <div className="card p-8">
        <h1 className="text-2xl font-bold mb-6 text-center">Ingresar a UrbanNest</h1>
        {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</p>}
        <form onSubmit={handle} className="space-y-4">
          <div><label className="text-sm font-medium text-gray-700 block mb-1">Email</label>
            <input className="input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required/></div>
          <div><label className="text-sm font-medium text-gray-700 block mb-1">Contraseña</label>
            <input className="input" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required/></div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-4">
          ¿No tienes cuenta? <Link to="/register" className="text-indigo-600 font-medium">Regístrate</Link>
        </p>
      </div>
    </div>
  );
}
