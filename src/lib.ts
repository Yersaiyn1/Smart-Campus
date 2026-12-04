import type { Room, Booking, CheckResult } from "./types";
import { MAX_BOOKING_MINUTES } from "./types";
import { findBookingViolations } from "./bookingRules";
import type { BookingRule } from "./bookingRules";

export const REASON_TEXT: Record<BookingRule, string> = {
  invalidStart: "Invalid start time.",
  invalidEnd: "Invalid end time.",
  endBeforeStart: "End time must be later than start time.",
  startInPast: "Start time must be in the future.",
  tooLong: `Shorten the time slot to ${MAX_BOOKING_MINUTES} minutes or less.`,
  roomBlocked: "Room is blocked.",
  overlap: "Overlaps with another booking.",
};

/**
 * Returns Available / Unavailable with human-readable reasons for a candidate booking.
 * Does NOT mutate bookings.
 */
export function checkAvailability(
  roomId: string,
  start: number,
  end: number,
  currentTime: number,
  room: Room | undefined,
  existing: Booking[]
): CheckResult {
  const violations = findBookingViolations(roomId, start, end, currentTime, room, existing);
  return violations.length === 0
    ? { status: "available" }
    : { status: "unavailable", reasons: violations.map((v) => REASON_TEXT[v]) };
}

export function minutesToLabel(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function labelToMinutes(label: string): number {
  const [h, m] = label.split(":").map(Number);
  return h * 60 + m;
}
