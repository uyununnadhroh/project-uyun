import type { OrderStatus, PaymentStatus, PaymentMethod, FulfillmentMethod, OcrStatus } from "@prisma/client";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_CONFIRMATION: "Pesanan diterima",
  AWAITING_PAYMENT: "Pesanan diterima",
  AWAITING_VERIFICATION: "Menunggu konfirmasi pembayaran",
  PAYMENT_CONFIRMED: "Masuk produksi",
  SCHEDULED: "Masuk produksi",
  IN_PRODUCTION: "Masuk produksi",
  PACKING: "Masuk produksi",
  READY: "Siap Diambil / Siap Diantar",
  OUT_FOR_DELIVERY: "Diantar",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

export const STATUS_FILTERS: Partial<Record<OrderStatus, OrderStatus[]>> = {
  PENDING_CONFIRMATION: ["PENDING_CONFIRMATION", "AWAITING_PAYMENT"],
  AWAITING_VERIFICATION: ["AWAITING_VERIFICATION"],
  IN_PRODUCTION: ["IN_PRODUCTION", "SCHEDULED", "PAYMENT_CONFIRMED", "PACKING"],
  READY: ["READY"],
  OUT_FOR_DELIVERY: ["OUT_FOR_DELIVERY"],
  COMPLETED: ["COMPLETED"],
  CANCELLED: ["CANCELLED"],
};

export function orderStatusLabel(status: OrderStatus, fulfillment?: FulfillmentMethod) {
  if (status === "READY" && fulfillment) return fulfillment === "PICKUP" ? "Siap Diambil" : "Siap Diantar";
  return ORDER_STATUS_LABEL[status];
}

export const ORDER_STATUS_TONE: Record<OrderStatus, string> = {
  PENDING_CONFIRMATION: "amber",
  AWAITING_PAYMENT: "amber",
  AWAITING_VERIFICATION: "blue",
  PAYMENT_CONFIRMED: "green",
  SCHEDULED: "violet",
  IN_PRODUCTION: "violet",
  PACKING: "violet",
  READY: "teal",
  OUT_FOR_DELIVERY: "teal",
  COMPLETED: "green",
  CANCELLED: "red",
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  PARTIAL: "DP diterima",
  UNPAID: "Belum Dibayar",
  WAITING_VERIFICATION: "Menunggu Verifikasi",
  REJECTED: "Bukti Ditolak",
  PAID: "Lunas",
  VOID: "Dibatalkan",
  REFUNDED: "Dikembalikan",
};

export const PAYMENT_STATUS_TONE: Record<PaymentStatus, string> = {
  PARTIAL: "teal",
  UNPAID: "amber",
  WAITING_VERIFICATION: "blue",
  REJECTED: "red",
  PAID: "green",
  VOID: "gray",
  REFUNDED: "gray",
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  CASH: "Cash",
  TRANSFER: "Transfer Bank",
};

export const FULFILLMENT_LABEL: Record<FulfillmentMethod, string> = {
  PICKUP: "Pick Up",
  DELIVERY: "Delivery",
};

export const OCR_STATUS_LABEL: Record<OcrStatus, string> = {
  PENDING: "Sedang dibaca",
  MATCH: "Nominal cocok",
  NEEDS_REVIEW: "Perlu Pemeriksaan",
  FAILED: "Perlu Pemeriksaan (OCR gagal)",
};

/** Beberapa status dari pesanan lama berada pada tahap yang sama. */
export function trackingStage(status: OrderStatus, fulfillment: FulfillmentMethod): OrderStatus {
  switch (status) {
    case "AWAITING_PAYMENT": return "PENDING_CONFIRMATION";
    case "PAYMENT_CONFIRMED":
    case "SCHEDULED":
    case "PACKING": return "IN_PRODUCTION";
    case "READY": return fulfillment === "DELIVERY" ? "IN_PRODUCTION" : "READY";
    default: return status;
  }
}

export function orderTransitions(status: OrderStatus, fulfillment: FulfillmentMethod): OrderStatus[] {
  switch (status) {
    case "PENDING_CONFIRMATION": return ["IN_PRODUCTION", "CANCELLED"];
    case "AWAITING_PAYMENT":
    case "AWAITING_VERIFICATION": return ["CANCELLED"];
    case "PAYMENT_CONFIRMED":
    case "SCHEDULED":
    case "PACKING":
    case "IN_PRODUCTION": return [fulfillment === "DELIVERY" ? "OUT_FOR_DELIVERY" : "READY", "CANCELLED"];
    case "READY": return [fulfillment === "DELIVERY" ? "OUT_FOR_DELIVERY" : "COMPLETED", "CANCELLED"];
    case "OUT_FOR_DELIVERY": return ["COMPLETED", "CANCELLED"];
    default: return [];
  }
}

/** Status yang menempati kapasitas produksi & stok (pesanan aktif) */
export const ACTIVE_STATUSES: OrderStatus[] = [
  "PENDING_CONFIRMATION",
  "AWAITING_PAYMENT",
  "AWAITING_VERIFICATION",
  "PAYMENT_CONFIRMED",
  "SCHEDULED",
  "IN_PRODUCTION",
  "PACKING",
  "READY",
  "OUT_FOR_DELIVERY",
];

// Sisakan ruang untuk multipart dan data form pada batas request standar Vercel.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_UPLOAD_LABEL = "4 MiB";
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const ALLOWED_PROOF_TYPES = ["image/jpeg", "image/png"];
