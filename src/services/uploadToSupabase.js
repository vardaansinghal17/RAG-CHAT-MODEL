import { supabase } from "./supabase.service.js";

export async function uploadPDFtoSupabase(file) {
  const filePath = `${Date.now()}-${file.originalname}`;

  const { data, error } = await supabase.storage
    .from("pdfs")
    .upload(filePath, file.buffer, {
      contentType: "application/pdf",
    });

  if (error) throw error;

  return data.path;
}

export async function getPDFSignedURL(filePath) {
  const { data, error } = await supabase.storage
    .from("pdfs")
    .createSignedUrl(filePath, 60 * 60);

  if (error) throw error;

  return data.signedUrl;
}
