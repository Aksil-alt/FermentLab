// Point de retour après Stripe Checkout / portail client.
// Stripe exige une URL https : cette fonction redirige ensuite vers l'appli
// (fermentlab://, exp:// en développement, ou l'adresse web autorisée).
// Déployée avec --no-verify-jwt (le navigateur arrive ici sans jeton).

const ALLOWED = (Deno.env.get('ALLOWED_RETURN_PREFIXES') ?? 'fermentlab://,exp://,http://localhost:,http://127.0.0.1:')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

Deno.serve((req) => {
  const params = new URL(req.url).searchParams;
  const status = params.get('status') ?? 'success';
  const to = params.get('to') ?? '';

  // Pas de redirection ouverte : uniquement vers l'appli.
  if (!ALLOWED.some((prefix) => to.startsWith(prefix))) {
    return new Response(status === 'cancel' ? 'Paiement annulé. Vous pouvez revenir dans FermentLab.' : 'Merci ! Vous pouvez revenir dans FermentLab.', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  const target = new URL(to);
  target.searchParams.set('checkout', status);
  return new Response(null, { status: 302, headers: { Location: target.toString() } });
});
