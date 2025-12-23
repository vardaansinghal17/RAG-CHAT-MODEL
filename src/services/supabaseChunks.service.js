import { supabase } from "./supabase.service.js";

export async function storeChunksInSupabase({
  documentId,
  userId = null,
  chunks,
  embeddings,
}) {
  const rows = chunks.map((chunk, index) => ({
    document_id: documentId,
    user_id: userId,
    chunk_index: index,
    content: chunk,
    embedding: embeddings[index],
    metadata: {
      length: chunk.length,
    },
  }));

  const { error } = await supabase
    .from("pdf_chunks")
    .insert(rows);

  if (error) {
    throw error;
  }
}
