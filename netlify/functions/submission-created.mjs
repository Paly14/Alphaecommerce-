// Netlify la ejecuta sola cada vez que alguien envía un formulario de este sitio.
// Reenvía las respuestas del formulario "precall" al CRM, así aparecen en la ficha del lead.
// La URL del CRM (con su clave) está en la variable CRM_PRECALL_URL de Netlify, nunca en el código.
export const handler = async (event) => {
  let payload;
  try {
    payload = JSON.parse(event.body || "{}").payload || {};
  } catch {
    return { statusCode: 200, body: "sin datos" };
  }
  if (payload.form_name !== "precall") return { statusCode: 200, body: "otro formulario" };
  const url = process.env.CRM_PRECALL_URL;
  if (!url) {
    console.error("precall → CRM: falta la variable CRM_PRECALL_URL");
    return { statusCode: 200, body: "sin CRM" };
  }
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ data: payload.data || {}, created_at: payload.created_at }),
    });
    if (!r.ok) console.error("precall → CRM: respondió", r.status, await r.text());
    else console.log("precall → CRM: respuesta guardada");
  } catch (e) {
    console.error("precall → CRM: no se pudo enviar", e);
  }
  // Siempre 200: la respuesta del formulario ya quedó guardada en Netlify aunque el CRM falle.
  return { statusCode: 200, body: "ok" };
};
