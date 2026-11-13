// Reçoit les événements Stripe et tient à jour subscriptions + profiles.is_premium.
// Secrets : STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
// Déployée avec --no-verify-jwt : l'authenticité est vérifiée par la signature Stripe.

import { createClient } from 'npm:@supabase/supabase-js@2';
import Stripe from 'npm:stripe@17';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, { httpClient: Stripe.createFetchHttpClient() });
const crypto = Stripe.createSubtleCryptoProvider();
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

const ACTIVE = new Set(['active', 'trialing', 'past_due']);

/** Fin de période : sur l'abonnement (anciennes versions d'API) ou sur ses lignes (récentes). */
function periodEnd(sub: Stripe.Subscription): number | null {
  const legacy = (sub as unknown as { current_period_end?: number }).current_period_end;
  const item = sub.items?.data?.[0] as unknown as { current_period_end?: number } | undefined;
  return item?.current_period_end ?? legacy ?? null;
}

async function syncSubscription(sub: Stripe.Subscription) {
  const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer.id;

  // Retrouve l'utilisateur : métadonnées, sinon via le client Stripe enregistré.
  let userId = sub.metadata?.user_id as string | undefined;
  if (!userId) {
    const { data } = await admin.from('subscriptions').select('user_id').eq('stripe_customer_id', customerId).maybeSingle();
    userId = data?.user_id;
  }
  if (!userId) {
    console.warn('Abonnement sans utilisateur connu', sub.id);
    return;
  }

  const end = periodEnd(sub);
  const endIso = end ? new Date(end * 1000).toISOString() : null;
  const plan = sub.items?.data?.[0]?.price?.recurring?.interval === 'year' ? 'yearly' : 'monthly';
  const active = ACTIVE.has(sub.status);

  await admin.from('subscriptions').upsert({
    user_id: userId,
    stripe_customer_id: customerId,
    stripe_subscription_id: sub.id,
    status: sub.status,
    plan,
    current_period_end: endIso,
    cancel_at_period_end: sub.cancel_at_period_end,
  });

  if (active) {
    // Premium jusqu'à la fin de la période payée (+ 2 jours de marge pour le renouvellement).
    const until = end ? new Date((end + 2 * 86400) * 1000).toISOString() : null;
    await admin.from('profiles').update({ is_premium: true, premium_expires_at: until }).eq('id', userId);
  } else {
    // Ne touche pas un Premium offert à vie par un admin (premium_expires_at vide).
    await admin.from('profiles').update({ is_premium: false }).eq('id', userId).not('premium_expires_at', 'is', null);
  }
}

Deno.serve(async (req) => {
  const signature = req.headers.get('Stripe-Signature');
  if (!signature) return new Response('Signature manquante', { status: 400 });

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      await req.text(),
      signature,
      Deno.env.get('STRIPE_WEBHOOK_SECRET')!,
      undefined,
      crypto,
    );
  } catch (e) {
    console.error('Signature invalide', (e as Error).message);
    return new Response('Signature invalide', { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.mode === 'subscription' && session.subscription) {
          const subId = typeof session.subscription === 'string' ? session.subscription : session.subscription.id;
          await syncSubscription(await stripe.subscriptions.retrieve(subId));
        }
        break;
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await syncSubscription(event.data.object as Stripe.Subscription);
        break;
      default:
        break;
    }
  } catch (e) {
    console.error('Erreur de traitement', event.type, e);
    return new Response('Erreur', { status: 500 }); // Stripe réessaiera
  }

  return new Response(JSON.stringify({ received: true }), { headers: { 'Content-Type': 'application/json' } });
});
