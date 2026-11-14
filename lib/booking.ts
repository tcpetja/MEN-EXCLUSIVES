export type ServiceId = "consultation" | "measurement" | "alterations";

export interface Service {
  id: ServiceId;
  name: string;
  minutes: number;
  note: string;
}

export const SERVICES: Service[] = [
  {
    id: "consultation",
    name: "Consultation & Styling",
    minutes: 60,
    note: "A personalized consultation to understand your style, preferences, and the occasion, with guidance on fabrics, colors, and cuts.",
  },
  {
    id: "measurement",
    name: "Measurement & Fitting",
    minutes: 45,
    note: "Precise measurements, taken to guarantee the perfect fit. Further fittings are scheduled until comfort, posture, and proportion are flawless.",
  },
  {
    id: "alterations",
    name: "Fittings & Adjustments",
    minutes: 30,
    note: "Minor alterations to keep a perfect fit over time: sleeves, waist, seat or hem on a suit you already own.",
  },
];

export function getService(id: string | null | undefined) {
  return SERVICES.find((s) => s.id === id);
}

/** The atelier opens Monday to Saturday and takes bookings from tomorrow, up to 60 days ahead. */
export const OPEN_HOUR = 10;
export const CLOSE_HOUR = 18;
export const BOOKING_WINDOW_DAYS = 60;

export function isOpenDay(date: Date) {
  return date.getUTCDay() !== 0;
}

/** Start times for a service, every 30 minutes, ending by closing time. */
export function slotTimes(minutes: number) {
  const times: string[] = [];
  for (let t = OPEN_HOUR * 60; t + minutes <= CLOSE_HOUR * 60; t += 30) {
    times.push(`${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`);
  }
  return times;
}

export interface Slot {
  time: string;
  available: boolean;
}

export interface AppointmentRequest {
  service: ServiceId;
  date: string;
  time: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
}

export type FieldErrors = Partial<Record<"name" | "email" | "phone" | "notes", string>>;

export function validateDetails(input: Pick<AppointmentRequest, "name" | "email" | "phone" | "notes">) {
  const errors: FieldErrors = {};
  if (input.name.trim().length < 2) errors.name = "Enter your full name so we know who to expect.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.email.trim()))
    errors.email = "Enter an email address like name@example.com.";
  const digits = input.phone.replace(/\D/g, "");
  if (digits.length < 9 || digits.length > 15)
    errors.phone = "Enter a phone number with 9 to 15 digits, like 063 000 0000.";
  if (input.notes.length > 600) errors.notes = "Shorten your note to 600 characters or fewer.";
  return errors;
}
