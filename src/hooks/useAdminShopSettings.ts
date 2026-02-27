import { supabase } from '../lib/supabase';
import type { ShopDefaultLanguage } from '../types/database';

export async function updateShopSettings(params: {
  open_time?: string;
  close_time?: string;
  default_language?: ShopDefaultLanguage;
}): Promise<{ error: Error | null }> {
  const updatePayload: Record<string, unknown> = {};
  if (params.open_time !== undefined) updatePayload.open_time = params.open_time;
  if (params.close_time !== undefined) updatePayload.close_time = params.close_time;
  if (params.default_language !== undefined) updatePayload.default_language = params.default_language;
  if (Object.keys(updatePayload).length === 0) return { error: null };
  const { error } = await supabase
    .from('shop_settings')
    .update(updatePayload)
    .eq('id', 1);
  return { error: error ? new Error(error.message) : null };
}
