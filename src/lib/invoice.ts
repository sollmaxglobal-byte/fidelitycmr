import type { Shipment } from "@/data/shipments";

export type InvoiceLine = { label: string; detail: string; amount: number };

export type ShipmentInvoiceData = {
  number: string;
  issuedAt: string;
  lines: InvoiceLine[];
  total: number;
  status: "due" | "quote";
};

/**
 * Builds the invoice from the fee the operations team sets on the shipment.
 * The admin console is the single source of truth for the amount, so the
 * invoice never estimates freight on its own.
 */
export function buildInvoice(shipment: Shipment): ShipmentInvoiceData {
  const fee = Math.max(0, Number(shipment.feeAmount) || 0);
  const lines: InvoiceLine[] = [
    {
      label: "Freight & handling",
      detail: fee > 0 ? shipment.feeNote || "Set by operations" : "Awaiting quote from operations",
      amount: fee,
    },
  ];

  if (shipment.dutyFee > 0) {
    lines.push({
      label: "Customs duty",
      detail: shipment.dutyPaid ? "Paid" : "Outstanding",
      amount: shipment.dutyFee,
    });
  }

  const total = Math.round(lines.reduce((sum, line) => sum + line.amount, 0) * 100) / 100;

  return {
    number: `INV-${shipment.trackingNumber}`,
    issuedAt: shipment.shippedAt,
    lines,
    total,
    status: total === 0 ? "quote" : "due",
  };
}
