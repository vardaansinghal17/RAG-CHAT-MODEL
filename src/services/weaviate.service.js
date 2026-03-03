import axios from "axios";
const WEAVIATE_URL= process.env.WEAVIATE_URL;

const WEAVIATE_API_KEY = process.env.WEAVIATE_API_KEY; 

const headers = {
  "Content-Type": "application/json",
  "Authorization": `Bearer ${WEAVIATE_API_KEY}`,
};

export async function saveToWeaviate(text, vector, pdfId) {
  await axios.post(
    `${WEAVIATE_URL}/v1/objects`,
    {
      class: "Document",
      properties: {
        content: text,
        pdfId,
      },
      vector,
    },
    { headers }
  );
}

export async function searchWeaviate(vector, pdfId) {
  const response = await axios.post(
    `${WEAVIATE_URL}/v1/graphql`,
    {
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
    },
    { headers }
  );

  return response.data.data.Get.Document;
}