"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, MessageCircle } from "lucide-react";
import type { ServiceItem } from "@/types/cms";

const VEHICLE_TYPES = [
  "Sedan",
  "SUV",
  "Hatchback",
  "Coupe",
  "Luxury / Sports",
  "Convertible",
  "Pickup / 4x4",
  "Motorcycle",
  "Other",
];

const TIME_SLOTS = [
  "Morning (9:00 AM – 12:00 PM)",
  "Afternoon (12:00 PM – 4:00 PM)",
  "Evening (4:00 PM – 7:00 PM)",
  "Flexible",
];

const inputClass =
  "mt-1.5 w-full rounded-xl bg-[#1a1c20] px-4 py-3 text-sm text-white placeholder:text-stone-500 transition-colors focus:bg-[#22252a] focus:outline-none focus:ring-1 focus:ring-[#bc1520]";

export function EnquiryForm({
  services,
  initialServiceSlug,
}: {
  services: ServiceItem[];
  initialServiceSlug?: string;
}) {
  // Customer
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [sameAsMobile, setSameAsMobile] = useState(true);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [email, setEmail] = useState("");

  // Vehicle
  const [vehicleBrand, setVehicleBrand] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [vehicleType, setVehicleType] = useState("Sedan");
  const [vehicleRegistration, setVehicleRegistration] = useState("");
  const [vehicleColor, setVehicleColor] = useState("");

  // Services
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    if (!initialServiceSlug) return [];
    const match = services.find((s) => s.slug === initialServiceSlug);
    return match ? [match.id] : [];
  });
  const [additionalRequirements, setAdditionalRequirements] = useState("");

  // Booking
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("Morning (9:00 AM – 12:00 PM)");
  const [message, setMessage] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{
    referenceNumber: string;
    whatsappUrl: string | null;
  } | null>(null);

  useEffect(() => {
    if (sameAsMobile) {
      setWhatsappNumber(mobileNumber);
    }
  }, [sameAsMobile, mobileNumber]);

  function toggleService(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function validateForm(): string | null {
    if (!fullName.trim()) return "Please enter your full name.";
    if (mobileNumber.replace(/[^0-9]/g, "").length < 7) {
      return "Please enter a valid mobile number.";
    }
    if (!vehicleBrand.trim()) return "Please enter your vehicle brand.";
    if (!vehicleModel.trim()) return "Please enter your vehicle model.";
    if (!vehicleType.trim()) return "Please select a vehicle type.";
    if (services.length > 0 && selectedIds.length === 0 && !additionalRequirements.trim()) {
      return "Please select at least one service or describe your requirement.";
    }
    return null;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const issue = validateForm();
    if (issue) {
      setError(issue);
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const selectedServices = services.filter((s) => selectedIds.includes(s.id));

      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          mobileNumber: mobileNumber.trim(),
          whatsappNumber: (sameAsMobile ? mobileNumber : whatsappNumber).trim(),
          email: email.trim(),
          vehicleBrand: vehicleBrand.trim(),
          vehicleModel: vehicleModel.trim(),
          vehicleType,
          vehicleRegistration: vehicleRegistration.trim(),
          vehicleColor: vehicleColor.trim(),
          selectedServiceIds: selectedServices.map((s) => s.id),
          selectedServiceNames: selectedServices.map((s) => s.title),
          additionalRequirements: additionalRequirements.trim(),
          preferredDate: preferredDate || null,
          preferredTime,
          message: message.trim(),
        }),
      });

      const payload = (await res.json()) as {
        referenceNumber?: string;
        whatsappUrl?: string | null;
        error?: string;
      };

      if (!res.ok || !payload.referenceNumber) {
        throw new Error(payload.error || "Unable to submit enquiry.");
      }

      setSubmitted({
        referenceNumber: payload.referenceNumber,
        whatsappUrl: payload.whatsappUrl ?? null,
      });

      if (payload.whatsappUrl) {
        window.open(payload.whatsappUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit enquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl bg-[#101113] p-6 sm:p-8">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
          <Check className="size-6" />
        </span>
        <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-[#ff9297]">
          Enquiry Saved
        </p>
        <h2 className="mt-2 text-2xl font-medium tracking-tight text-white sm:text-3xl">
          Reference: {submitted.referenceNumber}
        </h2>
        <p className="mt-3 text-sm leading-6 text-stone-300">
          Your vehicle and service details have been recorded by our studio.
          {submitted.whatsappUrl
            ? " A pre-filled WhatsApp message has been prepared—please review and tap Send inside WhatsApp to complete your chat with our team."
            : " Our studio team will reach out shortly using your mobile number."}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {submitted.whatsappUrl && (
            <a
              href={submitted.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#25D366] px-5 text-sm font-semibold text-[#0b1f12] transition-opacity hover:opacity-90"
            >
              <MessageCircle className="size-4 fill-current" />
              Continue on WhatsApp
            </a>
          )}
          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="inline-flex min-h-12 items-center rounded-xl bg-[#1a1c20] px-5 text-sm font-medium text-white hover:bg-[#25282e]"
          >
            Submit another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 rounded-2xl bg-[#101113] p-6 sm:p-8"
    >
      {error && (
        <div
          role="alert"
          className="rounded-xl bg-[#bc1520]/20 px-4 py-3 text-sm text-[#ffd2d5]"
        >
          {error}
        </div>
      )}

      {/* 01 · Customer Information */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-6 place-items-center rounded-md bg-[#bc1520] text-xs font-bold text-white">
            01
          </span>
          <h3 className="text-lg font-medium text-white">Your Details</h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
              Full Name *
            </span>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter full name"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
              Mobile Number *
            </span>
            <input
              type="tel"
              required
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="Enter mobile number"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
              Email (Optional)
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
              className={inputClass}
            />
          </label>
        </div>

        <div className="space-y-2.5 pt-1">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-stone-300">
            <input
              type="checkbox"
              checked={sameAsMobile}
              onChange={(e) => setSameAsMobile(e.target.checked)}
              className="accent-[#bc1520]"
            />
            WhatsApp number is the same as my mobile number
          </label>
          {!sameAsMobile && (
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
                WhatsApp Number
              </span>
              <input
                type="tel"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="Enter WhatsApp number"
                className={inputClass}
              />
            </label>
          )}
        </div>
      </div>

      {/* 02 · Vehicle Information */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-6 place-items-center rounded-md bg-[#bc1520] text-xs font-bold text-white">
            02
          </span>
          <h3 className="text-lg font-medium text-white">Vehicle Details</h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
              Vehicle Brand *
            </span>
            <input
              type="text"
              required
              value={vehicleBrand}
              onChange={(e) => setVehicleBrand(e.target.value)}
              placeholder="Enter vehicle brand"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
              Vehicle Model *
            </span>
            <input
              type="text"
              required
              value={vehicleModel}
              onChange={(e) => setVehicleModel(e.target.value)}
              placeholder="Enter vehicle model"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
              Vehicle Type *
            </span>
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              className={inputClass}
            >
              {VEHICLE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
              Vehicle Color (Optional)
            </span>
            <input
              type="text"
              value={vehicleColor}
              onChange={(e) => setVehicleColor(e.target.value)}
              placeholder="Enter vehicle color"
              className={inputClass}
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
              Registration Number (Optional)
            </span>
            <input
              type="text"
              value={vehicleRegistration}
              onChange={(e) => setVehicleRegistration(e.target.value)}
              placeholder="Enter registration number"
              className={inputClass}
            />
          </label>
        </div>
      </div>

      {/* 03 · Select Services */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-6 place-items-center rounded-md bg-[#bc1520] text-xs font-bold text-white">
            03
          </span>
          <h3 className="text-lg font-medium text-white">Select Services</h3>
        </div>

        {services.length > 0 && (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {services.map((service) => {
              const checked = selectedIds.includes(service.id);
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => toggleService(service.id)}
                  aria-pressed={checked}
                  className={`flex items-center justify-between gap-3 rounded-xl p-3.5 text-left transition-colors ${
                    checked
                      ? "bg-[#bc1520]/20 text-white ring-1 ring-[#bc1520]"
                      : "bg-[#1a1c20] text-stone-200 hover:bg-[#22252a]"
                  }`}
                >
                  <div className="min-w-0">
                    <span className="block text-sm font-medium text-white">
                      {service.title}
                    </span>
                    {service.starting_price && (
                      <span className="mt-0.5 block text-xs text-stone-400">
                        From {service.starting_price}
                      </span>
                    )}
                  </div>
                  <span
                    className={`grid size-5 shrink-0 place-items-center rounded ${
                      checked
                        ? "bg-[#bc1520] text-white"
                        : "bg-white/10 text-transparent"
                    }`}
                  >
                    <Check className="size-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
            Additional Requirements (Optional)
          </span>
          <textarea
            rows={2}
            value={additionalRequirements}
            onChange={(e) => setAdditionalRequirements(e.target.value)}
            placeholder="Enter additional requirements"
            className={inputClass}
          />
        </label>
      </div>

      {/* 04 · Schedule & Notes */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-6 place-items-center rounded-md bg-[#bc1520] text-xs font-bold text-white">
            04
          </span>
          <h3 className="text-lg font-medium text-white">Preferred Schedule</h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
              Preferred Date (Optional)
            </span>
            <input
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
              Preferred Time
            </span>
            <select
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              className={inputClass}
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
              Message (Optional)
            </span>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter your message"
              className={inputClass}
            />
          </label>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="studio-button min-h-12 w-full justify-center text-sm font-semibold disabled:opacity-50"
      >
        {submitting ? "Submitting..." : "Submit & Continue to WhatsApp"}
      </button>
    </form>
  );
}
