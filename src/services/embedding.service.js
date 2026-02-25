import { createEmbedding } from "./openai.service.js";
import { saveToWeaviate } from "./weaviate.service.js";
import { storeChunksInSupabase } from "./supabaseChunks.service.js";

export async function storeChunks(chunks, documentId, userId = null) {
  const embeddings = [];

  for (const chunk of chunks) {
    const embedding = await createEmbedding(chunk);
    embeddings.push(embedding);

    await saveToWeaviate(chunk, embedding, documentId);
  }

  await storeChunksInSupabase({
    documentId,
    userId,
    chunks,
    embeddings,
  });
}
