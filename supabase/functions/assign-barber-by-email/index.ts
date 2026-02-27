import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return Response.json({ error: 'Missing Authorization header' }, { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  let body: { email?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email) {
    return Response.json({ error: 'Email is required' }, { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!serviceRoleKey) {
    return Response.json({ error: 'Server configuration error' }, { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const token = authHeader.replace(/^Bearer\s+/i, '');
  const { data: { user: caller }, error: userError } = await userClient.auth.getUser(token);
  if (userError || !caller) {
    return Response.json({ error: 'Unauthorized' }, { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const { data: profile, error: profileError } = await adminClient
    .from('profiles')
    .select('role')
    .eq('id', caller.id)
    .single();

  if (profileError || !profile || profile.role !== 'admin') {
    return Response.json({ error: 'Forbidden: admin only' }, { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  let usersData: { users?: { id: string; email?: string }[] };
  try {
    const result = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (result.error) {
      return Response.json({ error: result.error.message }, { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    usersData = result.data ?? {};
  } catch (listErr) {
    const msg = listErr instanceof Error ? listErr.message : String(listErr);
    return Response.json({ error: `List users failed: ${msg}` }, { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const targetUser = (usersData?.users ?? []).find((u: { email?: string }) => (u.email ?? '').toLowerCase() === email);
  if (!targetUser) {
    return Response.json({ error: 'User with this email not found' }, { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const targetId = targetUser.id;

  const { error: updateError } = await adminClient
    .from('profiles')
    .update({ role: 'barber' })
    .eq('id', targetId);

  if (updateError) {
    return Response.json({ error: updateError.message }, { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const { data: targetProfile } = await adminClient.from('profiles').select('full_name').eq('id', targetId).single();
  const displayName = (targetProfile?.full_name ?? '').trim() || email.split('@')[0] || 'Barber';

  const { error: insertError } = await adminClient
    .from('barbers')
    .upsert({ id: targetId, display_name: displayName, active: true }, { onConflict: 'id' });

  if (insertError) {
    return Response.json({ error: insertError.message }, { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  return Response.json({ ok: true, message: 'Barber role assigned' }, { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
});
