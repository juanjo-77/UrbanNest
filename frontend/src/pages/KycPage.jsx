import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { ShieldCheck, Upload, CheckCircle, XCircle } from 'lucide-react';

export default function KycPage() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileRef = useRef();
  const navigate = useNavigate();

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!preview) return;
    setLoading(true); setResult(null);
    try {
      const base64 = preview.split(',')[1];
      const { data } = await api.post('/kyc/verify', { base64Image: base64 });
      setResult(data);
      if (data.approved) {
        setTimeout(() => navigate('/'), 2500);
      }
    } catch { setResult({ approved: false, reason: 'Error de conexión.' }); }
    setLoading(false);
  };

  return (
    <div className="max-w-lg mx-auto mt-10">
      <div className="card p-8">
        <div className="flex items-center gap-3 mb-6">
          <ShieldCheck size={28} className="text-indigo-600"/>
          <div>
            <h1 className="text-xl font-bold">Verificación de identidad</h1>
            <p className="text-sm text-gray-500">Sube una foto de tu cédula para poder reservar</p>
          </div>
        </div>
        <div onClick={() => fileRef.current.click()}
          className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-indigo-500 transition-colors mb-4">
          {preview
            ? <img src={preview} className="max-h-48 mx-auto rounded-lg object-contain"/>
            : <><Upload className="mx-auto text-gray-400 mb-3" size={32}/>
               <p className="text-gray-500 text-sm">Haz clic para subir la foto de tu cédula</p></>}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile}/>
        <button onClick={handleSubmit} disabled={!preview || loading}
          className="btn-primary w-full py-3 mb-4 disabled:opacity-50">
          {loading ? '🤖 Analizando con IA...' : 'Verificar identidad'}
        </button>
        {result && (
          <div className={`rounded-xl p-4 ${result.approved ? 'bg-green-50' : 'bg-red-50'}`}>
            <div className="flex items-center gap-2 mb-2">
              {result.approved ? <CheckCircle className="text-green-600" size={20}/> : <XCircle className="text-red-600" size={20}/>}
              <span className={`font-semibold ${result.approved ? 'text-green-700' : 'text-red-700'}`}>
                {result.approved ? '¡Identidad verificada!' : 'Verificación rechazada'}
              </span>
            </div>
            {result.approved && (
              <div className="text-sm text-gray-600 space-y-1">
                <p><strong>Nombre:</strong> {result.names} {result.lastNames}</p>
                <p><strong>Documento:</strong> {result.documentNumber}</p>
                <p className="text-indigo-600 font-medium mt-2">Redirigiendo al inicio...</p>
              </div>
            )}
            {!result.approved && <p className="text-sm text-red-600 mt-1">{result.reason}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
