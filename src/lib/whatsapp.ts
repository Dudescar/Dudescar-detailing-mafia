export function normalizeWhatsAppDigits(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw.replace(/[^0-9]/g, "");
}

export function formatPhoneDisplay(raw: string | null | undefined): string {
  const trimmed = raw?.trim() ?? "";
  if (!trimmed) return "";
  if (trimmed.includes(" ") || trimmed.startsWith("+")) return trimmed;
  const digits = normalizeWhatsAppDigits(trimmed);
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return `+${digits}`;
}

export function buildWhatsAppUrl(
  rawNumber: string | null | undefined,
  message?: string
): string | null {
  const digits = normalizeWhatsAppDigits(rawNumber);
  if (!digits) return null;

  const base = `https://wa.me/${digits}`;
  if (!message) return base;

  return `${base}?text=${encodeURIComponent(message)}`;
}

export interface EnquiryWhatsAppPayload {
  referenceNumber: string;
  fullName: string;
  mobileNumber: string;
  whatsappNumber?: string;
  email?: string;
  vehicleBrand: string;
  vehicleModel: string;
  vehicleType: string;
  vehicleRegistration?: string;
  vehicleColor?: string;
  selectedServiceNames: string[];
  additionalRequirements?: string;
  preferredDate?: string;
  preferredTime?: string;
  message?: string;
}

export function formatEnquiryWhatsAppMessage(
  data: EnquiryWhatsAppPayload
): string {
  const lines: string[] = [
    "*New Car Detailing Enquiry*",
    `Reference: ${data.referenceNumber}`,
    "",
    "*Customer Details*",
    `Name: ${data.fullName}`,
    `Mobile: ${data.mobileNumber}`,
  ];

  if (data.whatsappNumber) lines.push(`WhatsApp: ${data.whatsappNumber}`);
  if (data.email) lines.push(`Email: ${data.email}`);

  lines.push(
    "",
    "*Vehicle Details*",
    `Vehicle: ${data.vehicleBrand} ${data.vehicleModel} (${data.vehicleType})`
  );

  if (data.vehicleRegistration) lines.push(`Reg. No: ${data.vehicleRegistration}`);
  if (data.vehicleColor) lines.push(`Color: ${data.vehicleColor}`);

  lines.push(
    "",
    "*Selected Services*",
    ...(data.selectedServiceNames.length > 0
      ? data.selectedServiceNames.map((name) => `• ${name}`)
      : ["• General detailing consultation"])
  );

  if (data.additionalRequirements) {
    lines.push(`Additional Requirements: ${data.additionalRequirements}`);
  }

  if (data.preferredDate || data.preferredTime || data.message) {
    lines.push("", "*Booking Preferences*");
    if (data.preferredDate) lines.push(`Preferred Date: ${data.preferredDate}`);
    if (data.preferredTime) lines.push(`Preferred Time: ${data.preferredTime}`);
    if (data.message) lines.push(`Notes: ${data.message}`);
  }

  return lines.join("\n");
}
