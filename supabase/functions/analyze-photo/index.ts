// Edge Function Supabase : analyse d'une photo de fermentation avec OpenAI Vision.
// La clé OpenAI reste côté serveur : `supabase secrets set OPENAI_API_KEY=sk-...`
// Déploiement : `supabase functions deploy analyze-photo`
//
// Entrée  : { fermentationId: string, photoPath: string, entryId?: string }
// Sortie  : la ligne photo_analyses créée.

import { createClient } from 'npm:@supabase/supabase-js@2';

const OPENAI_MODEL = Deno.env.get('OPENAI_MODEL') ?? 'gpt-4o';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SYSTEM_PROMPT = `Tu es un expert en fermentation alimentaire (kombucha, kéfir, kimchi, miso, tempeh, levain, fromages végétaux).
On te montre une photo d'une fermentation maison. Analyse-la avec prudence et réponds UNIQUEMENT en JSON valide :
{
  "verdict": "sain" | "a_surveiller" | "probleme",
  "confidence": nombre entre 0 et 1,
  "mold_detected": booléen (moisissure duveteuse, colorée : verte, bleue, noire, rose, orange),
  "kahm_detected": booléen (levure kahm : film blanc plat et ridé, généralement sans danger),
  "findings": [{ "label": "court", "severity": "info" | "warning" | "danger", "detail": "une phrase" }],
  "summary": "2 phrases maximum, en français",
  "advice": "conseil concret, en français"
}
Règles : distingue bien un SCOBY neuf, des fils de levure brune, la levure kahm et une vraie moisissure.
Le mycélium blanc du tempeh et la croûte blanche d'un fromage à croûte fleurie sont normaux.
En cas de doute sur une moisissure, choisis "a_surveiller" ou "probleme" et recommande de jeter en cas de moisissure duveteuse.
Ne donne jamais de garantie sanitaire absolue.`;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée' }, 405);

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return json({ error: 'Non authentifié' }, 401);

  // Client « utilisateur » : respecte la RLS.
  const userClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: authHeader } },
  });
  // Client « service » : pour écrire l'analyse (pas de policy insert côté client).
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: 'Non authentifié' }, 401);

  let payload: { fermentationId?: string; photoPath?: string; entryId?: string };
  try {
    payload = await req.json();
  } catch {
    return json({ error: 'JSON invalide' }, 400);
  }
  const { fermentationId, photoPath, entryId } = payload;
  if (!fermentationId || !photoPath) return json({ error: 'fermentationId et photoPath requis' }, 400);
  if (!photoPath.startsWith(`${user.id}/`)) return json({ error: 'Photo non autorisée' }, 403);

  // Vérifie la propriété de la fermentation (via RLS) et récupère le contexte.
  const { data: fermentation, error: fErr } = await userClient
    .from('fermentations')
    .select('id, user_id, title, category, started_at')
    .eq('id', fermentationId)
    .single();
  if (fErr || !fermentation || fermentation.user_id !== user.id) {
    return json({ error: 'Fermentation introuvable' }, 404);
  }

  // Quota (3/mois gratuit, illimité premium).
  const { data: remaining } = await userClient.rpc('ai_analyses_remaining');
  if (typeof remaining === 'number' && remaining <= 0) {
    return json({ error: 'quota_atteint', message: 'Quota mensuel atteint. Passez à Premium pour des analyses illimitées.' }, 402);
  }

  // URL signée courte durée pour qu'OpenAI puisse lire la photo privée.
  const { data: signed, error: sErr } = await admin.storage
    .from('fermentation-photos')
    .createSignedUrl(photoPath, 120);
  if (sErr || !signed) return json({ error: 'Photo introuvable' }, 404);

  const days = Math.max(0, Math.floor((Date.now() - new Date(fermentation.started_at).getTime()) / 86_400_000));

  const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      response_format: { type: 'json_object' },
      temperature: 0.2,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            { type: 'text', text: `Type : ${fermentation.category}. Nom : « ${fermentation.title} ». Jour ${days} de fermentation.` },
            { type: 'image_url', image_url: { url: signed.signedUrl, detail: 'high' } },
          ],
        },
      ],
    }),
  });

  if (!openaiRes.ok) {
    console.error('OpenAI error', openaiRes.status, await openaiRes.text());
    return json({ error: 'Analyse indisponible, réessayez plus tard.' }, 502);
  }

  const completion = await openaiRes.json();
  let result: Record<string, unknown>;
  try {
    result = JSON.parse(completion.choices[0].message.content);
  } catch {
    return json({ error: 'Réponse IA illisible' }, 502);
  }

  const verdict = ['sain', 'a_surveiller', 'probleme'].includes(result.verdict as string)
    ? result.verdict
    : 'a_surveiller';

  const { data: analysis, error: insErr } = await admin
    .from('photo_analyses')
    .insert({
      fermentation_id: fermentationId,
      entry_id: entryId ?? null,
      user_id: user.id,
      photo_path: photoPath,
      verdict,
      confidence: Math.min(1, Math.max(0, Number(result.confidence) || 0)),
      mold_detected: Boolean(result.mold_detected),
      kahm_detected: Boolean(result.kahm_detected),
      findings: Array.isArray(result.findings) ? result.findings.slice(0, 8) : [],
      summary: String(result.summary ?? 'Analyse effectuée.'),
      advice: result.advice ? String(result.advice) : null,
      model: OPENAI_MODEL,
    })
    .select()
    .single();

  if (insErr) return json({ error: insErr.message }, 500);
  return json(analysis);
});
