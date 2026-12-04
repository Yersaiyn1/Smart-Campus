import type { Room, Booking } from "./types";
import { MAX_BOOKING_MINUTES, MINUTES_PER_DAY } from "./types";

export type BookingRule =
  | "invalidStart"
  | "invalidEnd"
  | "endBeforeStart"
  | "startInPast"
  | "tooLong"
  | "roomBlocked"
  | "overlap";

export function findBookingViolations(
  roomId: string,
  start: number,
  end: number,
  currentTime: number,
  room: Room | undefined,
  existing: Booking[]
): BookingRule[] {
  const violations: BookingRule[] = [];
  if (start < 0 || start >= MINUTES_PER_DAY) violations.push("invalidStart");
  if (end <= 0 || end > MINUTES_PER_DAY) violations.push("invalidEnd");
  if (start >= end) violations.push("endBeforeStart");
  if (start <= currentTime) violations.push("startInPast");
  if (end > start && end - start > MAX_BOOKING_MINUTES) violations.push("tooLong");
  if (room?.blocked) violations.push("roomBlocked");
  if (end > start && existing.some((b) => b.roomId === roomId && start < b.end && b.start < end)) {
    violations.push("overlap");
  }
  return violations;
}
