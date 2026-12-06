/**
 * Phone numbers are shown with spaces and brackets for reading, but a tel: or
 * sms: link needs only the digits (plus a leading + for international lines).
 */
export function phoneDialValue(number: string) {
  const value = String(number ?? "").trim();
  const international = value.startsWith("+");
  const digits = value.replace(/\D/g, "");
  return international ? `+${digits}` : digits;
}

export function telHref(number: string) {
  return `tel:${phoneDialValue(number)}`;
}

export function smsHref(number: string) {
  return `sms:${phoneDialValue(number)}`;
}
