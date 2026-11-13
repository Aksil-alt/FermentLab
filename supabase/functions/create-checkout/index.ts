// Crée une session Stripe Checkout pour l'abonnement Premium.
// Entrée : { plan: 'monthly' | 'yearly', returnUrl: string }
// Sortie : { url } — la page de paiement Stripe à ouvrir.
//
// Secrets : STRIPE_SECRET_KEY, STRIPE_PRICE_MONTHLY, STRIPE_PRICE_YEARLY

import { createClient } from 'npm:@supabase/supabase-js@2';
import Stripe from 'npm:stripe@17';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, { httpClient: Stripe.createFetchHttpClient() });

const PRICES: Record<string, string | undefined> = {
  monthly: Deno.env.get('STRIPE_PRICE_MONTHLY'),
  yearly: Deno.env.get('STRIPE_PRICE_YEARLY'),
};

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
  const admin = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: 'Non authentifié' }, 401);

  const { plan, returnUrl } = await req.json().catch(() => ({}));
  const price = PRICES[plan];
  if (!price) return json({ error: 'Formule inconnue' }, 400);
  if (typeof returnUrl !== 'string' || !returnUrl) return json({ error: 'returnUrl requis' }, 400);

  // Déjà abonné ? On évite un double abonnement.
  const { data: existing } = await admin.from('subscriptions').select('*').eq('user_id', user.id).maybeSingle();
  if (existing && ['active', 'trialing', 'past_due'].includes(existing.status ?? '')) {
    return json({ error: 'deja_abonne', message: 'Vous avez déjà un abonnement en cours.' }, 409);
  }

  // Client Stripe : un par utilisateur, réutilisé.
  let customerId = existing?.stripe_customer_id as string | undefined;
  if (!customerId) {
    const customer = await stripe.customers.create({ email: user.email, metadata: { user_id: user.id } });
    customerId = customer.id;
    await admin.from('subscriptions').upsert({ user_id: user.id, stripe_customer_id: customerId });
  }

  // Retour vers l'appli via checkout-return (Stripe exige une URL https).
  const back = (status: string) =>
    `${supabaseUrl}/functions/v1/checkout-return?status=${status}&to=${encodeURIComponent(returnUrl)}`;

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: customerId,
    client_reference_id: user.id,
    line_items: [{ price, quantity: 1 }],
    subscription_data: { metadata: { user_id: user.id, plan } },
    metadata: { user_id: user.id, plan },
    allow_promotion_codes: true,
    locale: 'fr',
    success_url: back('success'),
    cancel_url: back('cancel'),
  });

  return json({ url: session.url });
});
