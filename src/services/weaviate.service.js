import axios from "axios";

const WEAVIATE_URL = "http://localhost:8080";

/**
 * Store a chunk
 */
export async function saveToWeaviate(text, vector, pdfId) {
  await axios.post(`${WEAVIATE_URL}/v1/objects`, {
    class: "Document",
    properties: {
      content: text,
      pdfId,
    },
    vector,
  });
}

/**
 * Search chunks
 */
export async function searchWeaviate(vector, pdfId) {
  const response = await axios.post(`${WEAVIATE_URL}/v1/graphql`, {
    query: `
      {
        Get {
          Document(
            nearVector: { vector: ${JSON.stringify(vector)} }
            where: {
              path: ["pdfId"]
              operator: Equal
              valueText: "${pdfId}"
            }
            limit: 3
          ) {
            content
          }
        }
      }
    `,
  });

  return response.data.data.Get.Document;
}
