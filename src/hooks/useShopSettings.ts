import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { ShopSettings } from '../types/database';

const defaultSettings: ShopSettings = {
  id: 1,
  open_time: '09:00',
  close_time: '17:00',
  default_language: 'sr',
};

async function fetchShopSettings(): Promise<ShopSettings> {
  const { data: row, error } = await supabase
    .from('shop_settings')
    .select('id, open_time, close_time, default_language')
    .eq('id', 1)
    .single();
  if (error || !row) return defaultSettings;
  return {
    id: row.id,
    open_time: String(row.open_time).slice(0, 5),
    close_time: String(row.close_time).slice(0, 5),
    default_language: (row.default_language === 'en' ? 'en' : 'sr') as ShopSettings['default_language'],
  };
}

export function useShopSettings() {
  const [data, setData] = useState<ShopSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    const settings = await fetchShopSettings();
    setData(settings);
    setLoading(false);
  }, []);

  useEffect(() => {
    let mounted = true;
    fetchShopSettings().then((settings) => {
      if (!mounted) return;
      setData(settings);
      setError(null);
      setLoading(false);
    });
    return () => { mounted = false; };
  }, []);

  return { data, loading, error, refetch };
}
