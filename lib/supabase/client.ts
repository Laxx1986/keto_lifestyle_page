import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Publikus kliens (böngészőben is használható)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Szerver oldali kliens (csak API route-okban és server componentekben!)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

// Kép feltöltése a recipe-images bucketbe
export async function uploadRecipeImage(
  file: File,
  fileName: string
): Promise<string | null> {
  const { data, error } = await supabaseAdmin.storage
    .from('recipe-images')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    console.error('Képfeltöltési hiba:', error);
    return null;
  }

  const { data: urlData } = supabaseAdmin.storage
    .from('recipe-images')
    .getPublicUrl(data.path);

  return urlData.publicUrl;
}
