// Recibe el formulario de contacto y lo envía por mail con Resend.
// Variables de entorno (Vercel):
//   RESEND_API_KEY  obligatoria
//   CONTACT_TO      destino (default contacto@trioni.net)
//   CONTACT_FROM    remitente en un dominio verificado en Resend
//                   (default onboarding@resend.dev, solo sirve para pruebas)

const esc = s => String(s).replace(/[&<>"']/g, c => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false });
  }

  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const v = (k, max) => String(b[k] || '').trim().slice(0, max);

  // Honeypot: si un bot lo completa, respondemos OK sin enviar nada
  if (v('web', 200)) return res.status(200).json({ ok: true });

  const nombre = v('nombre', 120);
  const empresa = v('empresa', 120);
  const email = v('email', 200);
  const tel = v('tel', 60);
  const tipo = v('tipo', 120);
  const mensaje = v('mensaje', 5000);

  const emailOk = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!nombre || tel.replace(/\D/g, '').length < 8 || !emailOk) {
    return res.status(400).json({ ok: false, error: 'invalid' });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(500).json({ ok: false, error: 'config' });

  const filas = [
    ['Nombre', nombre],
    empresa && ['Empresa', empresa],
    ['WhatsApp', tel],
    email && ['Email', email],
    tipo && ['Tipo de proyecto', tipo],
  ].filter(Boolean);

  // Link directo al chat. Si escribieron 10 dígitos (sin país), asumimos Argentina móvil (549)
  const digitos = tel.replace(/\D/g, '');
  const waUrl = 'https://wa.me/' + (digitos.length === 10 ? '549' + digitos : digitos);

  const valorHtml = (k, val) => {
    if (k === 'Email') return `<a href="mailto:${esc(val)}">${esc(val)}</a>`;
    if (k === 'WhatsApp') return `<a href="${waUrl}">${esc(val)}</a>`;
    return esc(val);
  };

  const html =
    '<h2>Nueva consulta desde trioni.net</h2>' +
    filas.map(([k, val]) => `<p><strong>${k}:</strong> ${valorHtml(k, val)}</p>`).join('') +
    (mensaje ? `<p><strong>Mensaje:</strong></p><p>${esc(mensaje).replace(/\n/g, '<br>')}</p>` : '') +
    `<p style="margin-top:24px"><a href="${waUrl}" style="background:#25D366;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:600">Responder por WhatsApp</a></p>`;

  const text =
    filas.map(([k, val]) => `${k}: ${val}`).join('\n') +
    (mensaje ? `\n\nMensaje:\n${mensaje}` : '') +
    `\n\nResponder por WhatsApp: ${waUrl}`;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || 'Trioni Web <onboarding@resend.dev>',
        to: [process.env.CONTACT_TO || 'contacto@trioni.net'],
        ...(email && { reply_to: email }),
        subject: `Nueva consulta de ${nombre}${tipo ? ' · ' + tipo : ''}`.replace(/[\r\n]+/g, ' '),
        html,
        text,
      }),
    });
    if (!r.ok) {
      console.error('Resend error', r.status, await r.text());
      return res.status(502).json({ ok: false, error: 'send' });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Resend fetch failed', err);
    return res.status(502).json({ ok: false, error: 'send' });
  }
};
