import "server-only";
import path from "path";
import os from "os";
import { prisma } from "./db";
import sharp from "sharp";
import { readFile } from "./storage";
import { extractFromText } from "./ocr-parse";

/**
 * OCR bukti transfer dengan Tesseract.js (berjalan lokal di server, data bahasa dari npm).
 * PENTING: OCR hanyalah ALAT BANTU untuk admin. Hasilnya tidak membuktikan keaslian transfer —
 * keputusan akhir selalu dilakukan admin dengan mengecek mutasi rekening.
 */

export async function runOcrForProof(proofId: string) {
  const proof = await prisma.paymentProof.findUnique({ where: { id: proofId }, include: { payment: true } });
  if (!proof) return;
  try {
    const { createWorker, PSM } = await import("tesseract.js");
    const worker = await createWorker("ind", 1, {
      langPath: path.resolve(process.cwd(), "node_modules/@tesseract.js-data/ind/4.0.0_best_int"),
      cachePath: os.tmpdir(),
      gzip: true,
    });
    try {
      // Batasi jumlah piksel dan pertahankan orientasi tangkapan layar.
      const raw = await readFile(proof.filePath);
      const image = await sharp(raw).rotate().flatten({ background: "white" })
        .resize({ width: 1500, height: 2300, fit: "inside", withoutEnlargement: true })
        .grayscale().normalize().sharpen().png().toBuffer();
      await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT });
      const { data } = await worker.recognize(image);
      const text = data.text.trim();
      const confidence = data.confidence;
      const res = extractFromText(text, proof.expectedAmount ?? proof.payment.amount);
      const readable = text.length >= 10;
      let note: string;
      if (!readable) note = "Teks pada gambar tidak terbaca. Periksa manual.";
      else if (res.matched) note = "Nominal yang terbaca sama dengan nominal yang harus dibayar. Tetap cek mutasi rekening sebelum menyetujui.";
      else if (res.amount != null) note = `Nominal terbaca (${res.amount.toLocaleString("id-ID")}) berbeda dengan nominal yang harus dibayar.`;
      else note = "Nominal tidak ditemukan pada gambar.";
      await prisma.paymentProof.update({
        where: { id: proofId },
        data: {
          ocrStatus: readable && res.matched ? "MATCH" : "NEEDS_REVIEW",
          ocrText: text.slice(0, 5000),
          ocrAmount: res.amount,
          ocrDate: res.date,
          ocrSenderName: res.sender,
          ocrConfidence: typeof confidence === "number" ? confidence : null,
          ocrNote: note,
        },
      });
    } finally {
      await worker.terminate();
    }
  } catch (e) {
    console.error("[ocr] gagal", e);
    await prisma.paymentProof.update({
      where: { id: proofId },
      data: { ocrStatus: "FAILED", ocrNote: "OCR gagal dijalankan. Periksa bukti secara manual." },
    });
  }
}
