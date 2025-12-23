import express from "express";
import { createEmbedding } from "../services/openai.service.js";
import { searchWeaviate } from "../services/weaviate.service.js";
import { askLLM } from "../services/openai.service.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { question, pdfId } = req.body;

    if (!question || !pdfId) {
      return res.status(400).json({ error: "question and pdfId required" });
    }

    // 1️⃣ Embed question
    const questionEmbedding = await createEmbedding(question);

    // 2️⃣ Retrieve relevant chunks from Weaviate
    const results = await searchWeaviate(questionEmbedding, pdfId);

    // ✅ FIX IS HERE
    const context = results.map(d => d.content).join("\n");

    // 3️⃣ Ask LLM
    const answer = await askLLM({ context, question });

    res.json({ answer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to answer question" });
  }
});

export default router;
