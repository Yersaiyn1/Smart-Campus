import { expect, it, vi } from "vitest";
import { findBookingViolations } from "./bookingRules";
import { bookings, rooms } from "./data";
import { explainAvailability } from "./explanation";
import { checkAvailability, minutesToLabel } from "./lib";
import type { ExplanationInput } from "./explanation";

const valid: ExplanationInput = {
  roomLabel: "Harper 101",
  startTime: "14:00",
  endTime: "15:00",
  isAvailable: true,
  reasonCode: "available",
};

it.each([
  ["available", 840, 900, 810, false, "available", "The room is free for the selected time."],
  ["overlap", 735, 765, 660, false, "overlap", "The selected time overlaps an existing booking."],
  ["blocked room", 840, 900, 810, true, "roomBlocked", "This room is currently blocked."],
  ["invalid interval", 900, 840, 810, false, "endBeforeStart", "Choose an end time after the start time."],
  ["past time", 480, 495, 810, false, "startInPast", "Choose a start time later than the current time."],
] as const)("%s matches the checker", async (_, start, end, now, blocked, reasonCode, explanation) => {
  const room = { ...rooms[0], blocked };
  const args = [room.id, start, end, now, room, bookings] as const;
  const status = reasonCode === "available" ? "available" : "unavailable";
  const result = checkAvailability(...args);
  expect(result.status).toBe(status);
  expect(findBookingViolations(...args)[0] ?? "available").toBe(reasonCode);
  expect(await explainAvailability({
    roomLabel: room.name,
    startTime: minutesToLabel(start),
    endTime: minutesToLabel(end),
    isAvailable: result.status === "available",
    reasonCode,
  })).toEqual({ source: "mock", explanation });
  expect(checkAvailability(...args)).toEqual(result);
});

it.each([
  ["empty", { roomLabel: " " }],
  ["malformed", { startTime: "14:XX" }],
  ["too long", { roomLabel: "A".repeat(81) }],
  ["contradictory", { isAvailable: false }],
  ["non-string reason", { reasonCode: ["overlap"], isAvailable: false }],
])("rejects %s input before calling the adapter", async (_, changes) => {
  const adapter = vi.fn();
  await expect(explainAvailability({ ...valid, ...changes } as ExplanationInput, adapter))
    .rejects.toThrow("Invalid explanation input.");
  expect(adapter).not.toHaveBeenCalled();
});

const fallback = { source: "fallback", explanation: "The availability check found a free slot." };

it("returns fallback and aborts on timeout", async () => {
  const adapter = vi.fn<(input: ExplanationInput, signal: AbortSignal) => Promise<unknown>>()
    .mockImplementation(() => new Promise(() => {}));
  expect(await explainAvailability(valid, adapter, 5)).toEqual(fallback);
  expect(adapter.mock.calls[0][1].aborted).toBe(true);
});

it("returns fallback on API error", async () => {
  const adapter = vi.fn().mockRejectedValue(new Error("Simulated API failure"));
  expect(await explainAvailability(valid, adapter)).toEqual(fallback);
});

it("returns fallback when a configured adapter is unavailable", async () => {
  expect(await explainAvailability(valid, null)).toEqual(fallback);
});

it.each([
  { explanation: "The room is booked by a professor." },
  { explanation: "A".repeat(301) },
  { explanation: "The room is free for the selected time.", status: "unavailable" },
  null,
])("returns fallback for invalid adapter output %#", async (output) => {
  expect(await explainAvailability(valid, async () => output)).toEqual(fallback);
});

it("only sends the declared context fields to the adapter", async () => {
  const input = { ...valid, bookingTitle: "Demo fixture" };
  const adapter = vi.fn().mockResolvedValue({ explanation: "The room is free for the selected time." });
  await explainAvailability(input, adapter);
  expect(adapter.mock.calls[0][0]).toEqual(valid);
});

it("rejects arrays even when they have an explanation property", async () => {
  const array = Object.assign([], { explanation: "The room is free for the selected time." });
  expect(await explainAvailability(valid, async () => array)).toEqual(fallback);
});
