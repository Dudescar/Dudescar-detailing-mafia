"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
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

const STEPS = [
  { id: 1, title: "Customer" },
  { id: 2, title: "Vehicle" },
  { id: 3, title: "Services" },
  { id: 4, title: "Schedule" },
];

const inputClass =
  "mt-1.5 w-full rounded-lg border border-white/10 bg-[#151618] px-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-[#ff858c] focus:outline-none";

export function EnquiryForm({
  services,
  initialServiceSlug,
}: {
  services: ServiceItem[];
  initialServiceSlug?: string;
}) {
  const [step, setStep] = useState(1);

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

  function validateStep(current: number): string | null {
    if (current === 1) {
      if (!fullName.trim()) return "Please enter your full name.";
      if (mobileNumber.replace(/[^0-9]/g, "").length < 7) {
        return "Please enter a valid mobile number.";
      }
    }
    if (current === 2) {
      if (!vehicleBrand.trim()) return "Please enter your vehicle brand.";
      if (!vehicleModel.trim()) return "Please enter your vehicle model.";
      if (!vehicleType.trim()) return "Please select a vehicle type.";
    }
    if (current === 3) {
      if (services.length > 0 && selectedIds.length === 0 && !additionalRequirements.trim()) {
        return "Please select at least one service or describe your requirement.";
      }
    }
    return null;
  }

  function nextStep() {
    const issue = validateStep(step);
    if (issue) {
      setError(issue);
      return;
    }
    setError(null);
    setStep((prev) => Math.min(4, prev + 1));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (step < 4) {
      nextStep();
      return;
    }

    const issue = validateStep(step);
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
      <div className="rounded-2xl border border-emerald-500/25 bg-[#1e1f21] p-6 sm:p-8">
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
              className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#25D366] px-5 text-sm font-semibold text-[#0b1f12] transition-opacity hover:opacity-90"
            >
              <MessageCircle className="size-4 fill-current" />
              Continue on WhatsApp
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              setSubmitted(null);
              setStep(1);
            }}
            className="inline-flex min-h-12 items-center rounded-lg border border-white/15 bg-[#2a2b2e] px-5 text-sm font-medium text-white hover:bg-[#35373b]"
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
      className="rounded-2xl border border-white/10 bg-[#1e1f21] p-5 sm:p-8"
    >
      {/* Progress indicator */}
      <div className="mb-8">
        <div className="grid grid-cols-4 gap-2">
          {STEPS.map((item) => {
            const active = item.id === step;
            const completed = item.id < step;
            return (
              <div key={item.id} className="space-y-2">
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    completed || active ? "bg-[#bc1520]" : "bg-white/10"
                  }`}
                />
                <p
                  className={`text-xs font-semibold ${
                    active
                      ? "text-white"
                      : completed
                        ? "text-[#ff9297]"
                        : "text-stone-500"
                  }`}
                >
                  0{item.id} · {item.title}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-[#ff6972]/30 bg-[#bc1520]/20 px-4 py-3 text-sm text-[#ffd2d5]"
        >
          {error}
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-xl font-medium text-white">Customer Information</h2>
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
                placeholder="Your full name"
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
                placeholder="+91 98765 43210"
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
                placeholder="you@example.com"
                className={inputClass}
              />
            </label>
          </div>
          <div className="space-y-2 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-stone-300">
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
                  placeholder="+91 98765 43210"
                  className={inputClass}
                />
              </label>
            )}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-xl font-medium text-white">Vehicle Information</h2>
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
                placeholder="e.g. Porsche, BMW, Toyota"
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
                placeholder="e.g. 911 Carrera, M340i, Fortuner"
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
                placeholder="e.g. GT Silver, Obsidian Black"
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
                placeholder="e.g. KL 02 AB 1234"
                className={inputClass}
              />
            </label>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <h2 className="text-xl font-medium text-white">Select Services</h2>
          {services.length === 0 ? (
            <p className="text-sm text-stone-400">
              No active services configured yet. Please describe your requirements
              below.
            </p>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {services.map((service) => {
                const checked = selectedIds.includes(service.id);
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => toggleService(service.id)}
                    aria-pressed={checked}
                    className={`flex flex-col rounded-xl border p-4 text-left transition-colors ${
                      checked
                        ? "border-[#bc1520] bg-[#bc1520]/15"
                        : "border-white/10 bg-[#151618] hover:border-white/25"
                    }`}
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#ff9297]">
                          {service.tag || service.number}
                        </span>
                        <h3 className="mt-0.5 text-sm font-semibold text-white">
                          {service.title}
                        </h3>
                      </div>
                      <span
                        className={`grid size-5 shrink-0 place-items-center rounded border ${
                          checked
                            ? "border-[#bc1520] bg-[#bc1520] text-white"
                            : "border-white/20"
                        }`}
                      >
                        {checked && <Check className="size-3.5" />}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-stone-400">
                      {service.description}
                    </p>
                    {service.starting_price && (
                      <span className="mt-2 text-xs font-medium text-stone-200">
                        From {service.starting_price}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <label className="block pt-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
              Additional Requirements (Optional)
            </span>
            <textarea
              rows={3}
              value={additionalRequirements}
              onChange={(e) => setAdditionalRequirements(e.target.value)}
              placeholder="e.g. Front bumper PPF only, swirl removal, interior leather conditioning..."
              className={inputClass}
            />
          </label>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <h2 className="text-xl font-medium text-white">Booking Details</h2>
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
                Additional Message (Optional)
              </span>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Any specific questions or pickup/drop requests..."
                className={inputClass}
              />
            </label>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#151618] p-4 text-xs text-stone-300 space-y-1.5">
            <p className="font-semibold text-white">Summary</p>
            <p>
              <span className="text-stone-400">Customer:</span> {fullName} ({mobileNumber})
            </p>
            <p>
              <span className="text-stone-400">Vehicle:</span> {vehicleBrand}{" "}
              {vehicleModel} · {vehicleType}
            </p>
            <p>
              <span className="text-stone-400">Services:</span>{" "}
              {services
                .filter((s) => selectedIds.includes(s.id))
                .map((s) => s.title)
                .join(", ") || "Custom consultation"}
            </p>
          </div>
        </div>
      )}

      <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setStep((prev) => prev - 1);
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/15 bg-[#2a2b2e] px-4 text-sm font-medium text-white hover:bg-[#35373b]"
          >
            <ChevronLeft className="size-4" /> Back
          </button>
        ) : (
          <span />
        )}

        {step < 4 ? (
          <button
            key="step-next-btn"
            type="button"
            onClick={nextStep}
            className="studio-button"
          >
            Continue <ChevronRight className="size-4" />
          </button>
        ) : (
          <button
            key="step-submit-btn"
            type="submit"
            disabled={submitting}
            className="studio-button disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit & Continue to WhatsApp"}
          </button>
        )}
      </div>
    </form>
  );
}
