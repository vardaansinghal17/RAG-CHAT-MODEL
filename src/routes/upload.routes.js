import express from "express";
import multer from "multer";
import axios from "axios";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

import { uploadPDFtoSupabase, getPDFSignedURL } from "../services/uploadToSupabase.js";
import { savePDFMetadata } from "../services/pdfMetadata.service.js";
import { chunkText } from "../utils/chunkText.js";
import { storeChunks } from "../services/embedding.service.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/", upload.single("pdf"), async (req, res) => {
  try {
    // 1️⃣ Upload PDF to Supabase
    const filePath = await uploadPDFtoSupabase(req.file);
    const signedUrl = await getPDFSignedURL(filePath);

    // 2️⃣ Save PDF metadata
    const pdfRecord = await savePDFMetadata({
      fileName: req.file.originalname,
      filePath: filePath,
      fileUrl: signedUrl,
    });

    // 3️⃣ Download PDF as buffer
    const response = await axios.get(signedUrl, {
      responseType: "arraybuffer",
    });

    const pdfData = new Uint8Array(response.data);

    // 4️⃣ Load PDF using pdfjs
    const pdfDoc = await pdfjsLib.getDocument({ data: pdfData }).promise;

    let extractedText = "";

    // 5️⃣ Extract text page by page
    for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      const content = await page.getTextContent();

      const pageText = content.items
        .map(item => item.str)
        .join(" ");

      extractedText += pageText + "\n";
    }

    // 6️⃣ Chunk text
    const chunks = chunkText(extractedText);

    // 7️⃣ Store embeddings
    await storeChunks(chunks, pdfRecord.id);

    res.json({
      message: "PDF uploaded & indexed successfully",
      pdfId: pdfRecord.id,
    });

  } catch (error) {
    console.error("PDF upload error:", error);
    res.status(500).json({ error: "Failed to process PDF" });
  }
});

export default router;
