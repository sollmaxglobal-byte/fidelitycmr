import type { Shipment } from "@/data/shipments";

/** Freight rate in USD per kg, by delivery mode. */
const FREIGHT_RATES: Record<string, number> = {
  "Air Freight": 6.5,
  "Sea Freight": 2.4,
  "Road Freight": 3.2,
};

const DEFAULT_RATE = 4;
const HANDLING_FEE = 25;

export type InvoiceLine = { label: string; detail: string; amount: number };

export type ShipmentInvoiceData = {
  number: string;
  issuedAt: string;
  lines: InvoiceLine[];
  total: number;
  paid: boolean;
};

/**
 * Builds the invoice figures from the shipment record. Freight is derived from
 * weight and mode (both fixed at booking), so the total stays stable while the
 * live status/location fields keep refreshing on the invoice.
 */
export function buildInvoice(shipment: Shipment): ShipmentInvoiceData {
  const rate = FREIGHT_RATES[shipment.mode] ?? DEFAULT_RATE;
  const freight = Math.round(shipment.weightKg * rate * 100) / 100;

  const lines: InvoiceLine[] = [
    {
      label: `Freight — ${shipment.mode}`,
      detail: `${shipment.weightKg} kg × $${rate.toFixed(2)}/kg`,
      amount: freight,
    },
    {
      label: "Handling & documentation",
      detail: `${shipment.pieces} piece${shipment.pieces === 1 ? "" : "s"}`,
      amount: HANDLING_FEE,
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
    paid: shipment.dutyPaid,
  };
}
