import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type Json = Record<string, unknown>;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return Response.json({ error: 'Missing Authorization header' }, { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!serviceRoleKey) {
    return Response.json({ error: 'Server configuration error' }, { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  // Identify caller from JWT
  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user }, error: userError } = await userClient.auth.getUser();
  if (userError || !user) {
    return Response.json({ error: 'Unauthorized', details: userError?.message ?? null }, { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  // Admin client (service role) used for deletion
  const admin = createClient(supabaseUrl, serviceRoleKey);
  const userId = user.id;

  // Best-effort deletions (ignore "no rows" cases)
  const errors: string[] = [];
  const safe = async (label: string, p: Promise<{ error: { message: string } | null }>) => {
    try {
      const res = await p;
      if (res.error) errors.push(`${label}: ${res.error.message}`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      errors.push(`${label}: ${msg}`);
    }
  };

  await safe('delete appointments', admin.from('appointments').delete().or(`client_id.eq.${userId},barber_id.eq.${userId}`));
  await safe('delete barber_breaks', admin.from('barber_breaks').delete().eq('barber_id', userId));
  await safe('delete barbers', admin.from('barbers').delete().eq('id', userId));
  await safe('delete profiles', admin.from('profiles').delete().eq('id', userId));

  // Finally delete auth user so they cannot log in again with same credentials
  try {
    const { error: delAuthError } = await admin.auth.admin.deleteUser(userId);
    if (delAuthError) errors.push(`delete auth user: ${delAuthError.message}`);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    errors.push(`delete auth user: ${msg}`);
  }

  if (errors.length) {
    return Response.json(
      { ok: false, error: 'Account deletion incomplete', details: errors } satisfies Json,
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  return Response.json({ ok: true } satisfies Json, { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
});

