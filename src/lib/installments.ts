export function validDeposit(amount: number | null | undefined, total: number): amount is number {
  return typeof amount === "number" && Number.isSafeInteger(amount) && amount > 0 && amount < total;
}

export function transferDue(payment: { amount: number; depositAmount: number | null; depositPaidAt: Date | string | null }) {
  if (payment.depositAmount === null) return payment.amount;
  return payment.depositPaidAt ? payment.amount - payment.depositAmount : payment.depositAmount;
}
