// Edge Function : reçoit les webhooks RevenueCat et met à jour profiles.is_premium.
// Configuration :
//   supabase secrets set REVENUECAT_WEBHOOK_SECRET=<valeur choisie>
//   RevenueCat > Integrations > Webhooks :
//     URL  = https://<projet>.supabase.co/functions/v1/revenuecat-webhook
//     Authorization header = Bearer <même valeur>
//   Déployer avec --no-verify-jwt (RevenueCat n'envoie pas de JWT Supabase).
// L'app appelle Purchases.logIn(<id utilisateur Supabase>), donc app_user_id = profiles.id.

import { createClient } from 'npm:@supabase/supabase-js@2';

const ACTIVE_EVENTS = new Set(['INITIAL_PURCHASE', 'RENEWAL', 'UNCANCELLATION', 'PRODUCT_CHANGE', 'NON_RENEWING_PURCHASE']);
const ENDED_EVENTS = new Set(['EXPIRATION']);

Deno.serve(async (req) => {
  const secret = Deno.env.get('REVENUECAT_WEBHOOK_SECRET');
  if (!secret || req.headers.get('Authorization') !== `Bearer ${secret}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { event } = await req.json();
  const userId: string | undefined = event?.app_user_id;
  if (!userId || userId.startsWith('$RCAnonymousID')) return new Response('ignored');

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  if (ACTIVE_EVENTS.has(event.type)) {
    await admin
      .from('profiles')
      .update({
        is_premium: true,
        premium_expires_at: event.expiration_at_ms ? new Date(event.expiration_at_ms).toISOString() : null,
      })
      .eq('id', userId);
  } else if (ENDED_EVENTS.has(event.type)) {
    await admin.from('profiles').update({ is_premium: false }).eq('id', userId);
  }

  return new Response('ok');
});
