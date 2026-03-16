export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { prompt, profile } = req.body;
  const goalMap = {
    recomp: 'recomposición corporal',
    deficit: 'pérdida de grasa',
    bulk: 'ganancia muscular'
  };

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{
          role: 'user',
          content: `Genera un plan de entrenamiento semanal de gym para: ${profile.days} días/semana, objetivo: ${goalMap[profile.goal]}, peso: ${profile.weight}kg, altura: ${profile.height}cm, edad: ${profile.age} años. Responde SOLO en JSON sin markdown: {"days":[{"name":"Lunes - Pecho/Tríceps","exercises":[{"name":"Press banca","sets":"4","reps":"8-10","rest":"90s"}]}]}. Incluye exactamente ${profile.days} días con 4-5 ejercicios cada uno.`
        }]
      })
    });

    const data = await response.json();
    const text = data.content.map(i => i.text || '').join('').replace(/```json|```/g, '').trim();
    const plan = JSON.parse(text);
    res.status(200).json(plan);
  } catch (e) {
    res.status(500).json({ error: 'Error generando el plan' });
  }
}
