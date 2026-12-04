import { describe, it, expect } from "vitest";
import { findBookingViolations } from "./bookingRules";
import { checkAvailability } from "./lib";
import type { Booking, Room } from "./types";

const room: Room = { id: "r1", name: "Test", building: "A", capacity: 10, blocked: false };
const blockedRoom: Room = { ...room, blocked: true };
const existing: Booking[] = [
  { id: "1", roomId: "r1", start: 600, end: 660, title: "Existing", bookedBy: "Me" },
];

describe("findBookingViolations", () => {
  it("returns no violations for a valid future slot", () => {
    expect(findBookingViolations("r1", 840, 900, 480, room, existing)).toEqual([]);
  });

  it("flags invalid start and end times", () => {
    expect(findBookingViolations("r1", -1, 60, -2, room, [])).toContain("invalidStart");
    expect(findBookingViolations("r1", 1400, 1500, 480, room, [])).toContain("invalidEnd");
    expect(findBookingViolations("r1", 0, 0, -1, room, [])).toContain("invalidEnd");
  });

  it("flags end not after start", () => {
    expect(findBookingViolations("r1", 900, 840, 480, room, [])).toContain("endBeforeStart");
  });

  it("flags start at or before the current time", () => {
    expect(findBookingViolations("r1", 480, 540, 480, room, [])).toContain("startInPast");
    expect(findBookingViolations("r1", 420, 540, 480, room, [])).toContain("startInPast");
  });

  it("allows a booking of exactly 120 minutes and flags 121", () => {
    expect(findBookingViolations("r1", 600, 720, 480, room, [])).not.toContain("tooLong");
    expect(findBookingViolations("r1", 600, 721, 480, room, [])).toContain("tooLong");
  });

  it("flags a blocked room", () => {
    expect(findBookingViolations("r1", 840, 900, 480, blockedRoom, [])).toEqual(["roomBlocked"]);
  });

  it("flags overlaps but allows bookings that only touch at endpoints", () => {
    expect(findBookingViolations("r1", 630, 690, 480, room, existing)).toContain("overlap");
    expect(findBookingViolations("r1", 660, 720, 480, room, existing)).not.toContain("overlap");
    expect(findBookingViolations("r1", 540, 600, 480, room, existing)).not.toContain("overlap");
  });

  it("ignores bookings for other rooms", () => {
    expect(findBookingViolations("r2", 630, 690, 480, room, existing)).not.toContain("overlap");
  });
});

describe("checkAvailability", () => {
  it("returns available for a valid slot", () => {
    expect(checkAvailability("r1", 840, 900, 480, room, existing)).toEqual({ status: "available" });
  });

  it("returns the human-readable reason for each violation", () => {
    const result = checkAvailability("r1", 630, 900, 480, blockedRoom, existing);
    expect(result).toEqual({
      status: "unavailable",
      reasons: ["Shorten the time slot to 120 minutes or less.", "Room is blocked.", "Overlaps with another booking."],
    });
  });

  it("does not mutate the bookings array", () => {
    const bookings: Booking[] = [
      { id: "2", roomId: "r1", start: 800, end: 900, title: "Later", bookedBy: "Me" },
      { id: "1", roomId: "r1", start: 600, end: 660, title: "Earlier", bookedBy: "Me" },
    ];
    const copy = JSON.parse(JSON.stringify(bookings));
    checkAvailability("r1", 700, 750, 480, room, bookings);
    expect(bookings).toEqual(copy);
  });
});
