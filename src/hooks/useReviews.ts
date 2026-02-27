import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export interface ReviewRow {
  id: string;
  author_name: string;
  rating: number;
  body: string;
  created_at: string;
}

async function fetchReviews(): Promise<ReviewRow[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('id, author_name, rating, body, created_at')
    .order('created_at', { ascending: false });
  if (error) return [];
  return (data ?? []).map((row) => ({
    id: row.id,
    author_name: row.author_name,
    rating: Number(row.rating),
    body: row.body,
    created_at: row.created_at,
  }));
}

export function useReviews() {
  const [data, setData] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    setLoading(true);
    const list = await fetchReviews();
    setData(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    let mounted = true;
    fetchReviews().then((list) => {
      if (!mounted) return;
      setData(list);
      setLoading(false);
    });
    return () => { mounted = false; };
  }, []);

  return { data, loading, refetch };
}

export async function submitReview(params: { author_name: string; rating: number; body: string }): Promise<{ error: Error | null }> {
  const { error } = await supabase.from('reviews').insert({
    author_name: params.author_name.trim(),
    rating: params.rating,
    body: params.body.trim(),
  });
  return { error: error ? new Error(error.message) : null };
}
