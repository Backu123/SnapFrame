/**
 * stripService.js
 * 
 * Client service layer for uploading, fetching, and listing photo strips.
 * Currently uses an in-memory mock with URL.createObjectURL so the entire
 * frontend flow works seamlessly offline without a backend.
 * 
 * YOU WILL REPLACE THE MOCKS HERE WITH REAL SUPABASE CALLS IN YOUR PRACTICE!
 */

// In-memory mock database of uploaded photo strips
const mockStripsDatabase = new Map();

/**
 * Uploads a finalized photo strip image blob and associated metadata.
 * 
 * @param {Blob} blob - The rendered PNG photo strip blob
 * @param {Object} meta - Additional metadata
 * @param {string} meta.theme - Selected theme identifier (e.g. 'ohana')
 * @param {string} [meta.caption] - Optional user caption
 * @returns {Promise<{ id: string, url: string }>} Resulting strip ID and public access URL
 */
export async function uploadStrip(blob, meta = {}) {
  // TODO(backend): Step 1 - Upload `blob` to Supabase Storage bucket 'strip-images'
  // const fileExt = 'png';
  // const fileName = `${crypto.randomUUID()}.${fileExt}`;
  // const { data: storageData, error: storageError } = await supabase.storage
  //   .from('strip-images')
  //   .upload(fileName, blob, { contentType: 'image/png' });

  // TODO(backend): Step 2 - Obtain public URL for uploaded file
  // const { data: { publicUrl } } = supabase.storage.from('strip-images').getPublicUrl(fileName);

  // TODO(backend): Step 3 - Insert record into Supabase PostgreSQL 'strips' table
  // const { data: rowData, error: dbError } = await supabase
  //   .from('strips')
  //   .insert({ image_url: publicUrl, theme: meta.theme, caption: meta.caption || '' })
  //   .select()
  //   .single();

  // --- MOCK IN-MEMORY IMPLEMENTATION (Replace when building your Supabase backend) ---
  const id = `snap-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const url = URL.createObjectURL(blob);

  const newStrip = {
    id,
    url,
    caption: meta.caption || 'SnapFrame Memory',
    theme: meta.theme || 'ohana',
    createdAt: new Date().toISOString(),
  };

  mockStripsDatabase.set(id, newStrip);

  // Simulate brief network latency (300ms) for realistic UI state testing
  await new Promise((resolve) => setTimeout(resolve, 300));

  return { id, url };
}

/**
 * Fetches a single strip by its unique ID.
 * 
 * @param {string} id - Unique identifier of the strip
 * @returns {Promise<{ id: string, url: string, caption: string, theme: string, createdAt: string } | null>}
 */
export async function getStrip(id) {
  // TODO(backend): Replace with Supabase select query
  // const { data, error } = await supabase
  //   .from('strips')
  //   .select('*')
  //   .eq('id', id)
  //   .single();
  // return data;

  // --- MOCK IN-MEMORY IMPLEMENTATION ---
  await new Promise((resolve) => setTimeout(resolve, 250));
  const record = mockStripsDatabase.get(id);
  return record || null;
}

/**
 * Lists all uploaded photo strips in descending chronological order.
 * 
 * @returns {Promise<Array<{ id: string, url: string, caption: string, theme: string, createdAt: string }>>}
 */
export async function listStrips() {
  // TODO(backend): Replace with Supabase select query
  // const { data, error } = await supabase
  //   .from('strips')
  //   .select('*')
  //   .order('created_at', { ascending: false });
  // return data || [];

  // --- MOCK IN-MEMORY IMPLEMENTATION ---
  await new Promise((resolve) => setTimeout(resolve, 250));
  return Array.from(mockStripsDatabase.values()).reverse();
}
