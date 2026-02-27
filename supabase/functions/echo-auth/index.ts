import 'jsr:@supabase/functions-js/edge-runtime.d.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function authSummary(authHeader: string | null) {
  if (!authHeader) return { hasAuth: false };
  const trimmed = authHeader.trim();
  const hasBearer = /^Bearer\s+/i.test(trimmed);
  const token = trimmed.replace(/^Bearer\s+/i, '');
  const segments = token.split('.').length;
  const hasWhitespace = /\s/.test(token);
  return {
    hasAuth: true,
    hasBearer,
    tokenLen: token.length,
    segments,
    hasWhitespace,
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const authHeader = req.headers.get('Authorization');
  const apikey = req.headers.get('apikey');

  return Response.json(
    {
      ok: true,
      auth: authSummary(authHeader),
      hasApikey: Boolean(apikey),
      apikeyPrefix: typeof apikey === 'string' ? apikey.slice(0, 18) : null,
    },
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
});

