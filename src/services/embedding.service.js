import { createEmbedding } from "./openai.service.js";
import { saveToWeaviate } from "./weaviate.service.js";

export async function storeChunks(chunks, pdfId) {
  for (const chunk of chunks) {
    const embedding = await createEmbedding(chunk);
    await saveToWeaviate(chunk, embedding, pdfId);
  }
}
