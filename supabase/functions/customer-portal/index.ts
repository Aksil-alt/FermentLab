// Ouvre le portail client Stripe (résilier, changer de carte, factures).
// Entrée : { returnUrl: string } — Sortie : { url }

import { createClient } from 'npm:@supabase/supabase-js@2';
import Stripe from 'npm:stripe@17';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, { httpClient: Stripe.createFetchHttpClient() });

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return json({ error: 'Non authentifié' }, 401);

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const userClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: 'Non authentifié' }, 401);

  const { data: sub } = await userClient.from('subscriptions').select('stripe_customer_id').eq('user_id', user.id).maybeSingle();
  if (!sub?.stripe_customer_id) return json({ error: 'Aucun abonnement' }, 404);

  const { returnUrl } = await req.json().catch(() => ({}));
  const session = await stripe.billingPortal.sessions.create({
    customer: sub.stripe_customer_id,
    locale: 'fr',
    return_url: `${supabaseUrl}/functions/v1/checkout-return?status=portal&to=${encodeURIComponent(returnUrl ?? '')}`,
  });

  return json({ url: session.url });
});
