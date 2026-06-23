require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');

const app = express();
app.use(express.json());

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'penamunozjuanjose64@gmail.com',
    pass: 'ksak wjpo cpkk begv'
  }
});

const templates = {
  booking_confirmed: (d) => ({
    subject: `✅ Reserva confirmada — ${d.propertyTitle}`,
    html: `<div style="font-family:sans-serif;max-width:500px;margin:auto">
      <h2 style="color:#4F46E5">¡Tu reserva está confirmada, ${d.guestName}!</h2>
      <p><strong>Inmueble:</strong> ${d.propertyTitle}</p>
      <p><strong>Check-in:</strong> ${new Date(d.checkIn).toLocaleDateString('es-CO')} — 2:00 PM</p>
      <p><strong>Check-out:</strong> ${new Date(d.checkOut).toLocaleDateString("es-CO")} — 12:00 PM</p>
      <p style="font-size:18px;margin-top:12px"><strong>Total a pagar:</strong> $${Number(d.totalPrice).toLocaleString("es-CO")} COP</p>
      <hr/><p style="color:#888;font-size:12px">UrbanNest — Tu hogar lejos de casa</p></div>`
  }),
  kyc_result: (d) => ({
    subject: d.approved ? '✅ Identidad verificada — UrbanNest' : '❌ Verificación rechazada — UrbanNest',
    html: `<div style="font-family:sans-serif;max-width:500px;margin:auto">
      <h2 style="color:${d.approved ? '#059669' : '#DC2626'}">
        ${d.approved ? `¡Hola ${d.name}, tu identidad fue verificada!` : 'Verificación no aprobada'}
      </h2>
      <p>${d.approved ? 'Ya puedes realizar reservas en UrbanNest.' : 'Intenta subir tu documento con mejor iluminación.'}</p>
    </div>`
  })
};

app.post('/notify', async (req, res) => {
  const { to, type, data } = req.body;
  const tmpl = templates[type];
  if (!tmpl) return res.status(400).json({ error: 'Unknown type' });
  const { subject, html } = tmpl(data);
  try {
    await transporter.sendMail({
      from: 'UrbanNest <penamunozjuanjose64@gmail.com>',
      to, subject, html
    });
    console.log(`[notify] ${type} → ${to}`);
    res.json({ ok: true });
  } catch (err) {
    console.error('[notify] error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get('/health', (_, res) => res.json({ status: 'ok' }));
app.listen(3001, () => console.log('Notifications running on :3001'));
