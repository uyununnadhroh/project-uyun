ALTER TYPE "PaymentStatus" ADD VALUE 'PARTIAL';
ALTER TABLE "payments" ADD COLUMN "depositAmount" INTEGER, ADD COLUMN "depositPaidAt" TIMESTAMP(3);
ALTER TABLE "payment_proofs" ADD COLUMN "expectedAmount" INTEGER;
