import { supabase } from "./supabase.service.js";

export async function savePDFMetadata({
  fileName,
  filePath,
  fileUrl,
}) {
  const { data, error } = await supabase
    .from("pdf_documents")
    .insert([
      {
        file_name: fileName,
        file_path: filePath,
        file_url: fileUrl,
      },
    ])
    .select()
    .single();

  if (error) throw error;

  return data;
}
