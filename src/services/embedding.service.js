import { createEmbedding } from "./openai.service.js";
import { saveToWeaviate } from "./weaviate.service.js";
import { storeChunksInSupabase } from "./supabaseChunks.service.js";

export async function storeChunks(chunks, documentId, userId = null) {
  const embeddings = [];

  for (const chunk of chunks) {
    const embedding = await createEmbedding(chunk);
    embeddings.push(embedding);

    // store in Weaviate (for search)
    await saveToWeaviate(chunk, embedding, documentId);
  }

  // store in Supabase (for persistence)
  await storeChunksInSupabase({
    documentId,
    userId,
    chunks,
    embeddings,
  });
}
