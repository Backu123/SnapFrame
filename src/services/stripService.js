import { supabase } from './supabaseClient';

const BUCKET = 'strip-images';

/**
 * Converts a database row (snake_case) into the camelCase shape used by the UI.
 */
function mapStrip(row) {
  return {
    id: row.id,
    url: row.image_url,
    caption: row.caption,
    theme: row.theme,
    createdAt: row.created_at,
  };
}

/**
 * Uploads a finalized photo strip image blob to Supabase Storage
 * and inserts its metadata into the `strips` table.
 *
 * @param {Blob} blob - The rendered PNG photo strip blob
 * @param {Object} meta - Additional metadata
 * @param {string} meta.theme - Selected theme identifier (e.g. 'ohana')
 * @param {string} [meta.caption] - Optional user caption
 * @returns {Promise<{ id: string, url: string }>} Resulting strip ID and public access URL
 */
export async function uploadStrip(blob, meta = {}) {
  const extMap = {
    'image/webp': 'webp',
    'image/jpeg': 'jpg',
    'image/png': 'png',
  };
  const fileExt = extMap[blob.type] || 'png';
  const fileName = `${crypto.randomUUID()}.${fileExt}`;

  // 1. Upload image blob to Supabase Storage bucket
  const { error: storageError } = await supabase.storage
    .from(BUCKET)
    .upload(fileName, blob, {
      contentType: blob.type || 'image/png',
      upsert: false,
    });

  if (storageError) {
    throw storageError;
  }

  // 2. Get public URL for the uploaded file
  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET).getPublicUrl(fileName);

  // 3. Insert record into PostgreSQL `strips` table
  const { data, error: dbError } = await supabase
    .from('strips')
    .insert({
      image_url: publicUrl,
      theme: meta.theme || 'ohana',
      caption: meta.caption || 'SnapFrame Memory',
    })
    .select()
    .single();

  if (dbError) {
    throw dbError;
  }

  return { id: data.id, url: data.image_url };
}

/**
 * Fetches a single strip by its unique ID.
 *
 * @param {string} id - Unique identifier of the strip
 * @returns {Promise<{ id: string, url: string, caption: string, theme: string, createdAt: string } | null>}
 */
export async function getStrip(id) {
  const { data, error } = await supabase
    .from('strips')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? mapStrip(data) : null;
}

/**
 * Lists all uploaded photo strips in descending chronological order.
 *
 * @returns {Promise<Array<{ id: string, url: string, caption: string, theme: string, createdAt: string }>>}
 */
export async function listStrips() {
  const { data, error } = await supabase
    .from('strips')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data || []).map(mapStrip);
}
