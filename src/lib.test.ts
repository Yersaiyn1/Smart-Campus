import { describe, it, expect } from "vitest";
import { checkAvailability } from "./lib";
import { Booking } from "./types";

describe("Smart Campus Availability", () => {
  const dummyRoom = { id: "r1", name: "Test", building: "A", capacity: 10, blocked: false };
  const dummyBookings: Booking[] = [
    { id: "1", roomId: "r1", start: 600, end: 660, title: "Existing", bookedBy: "Me" }
  ];

  // ТЕСТ НА BUG-A (Касание концами)
  it("AC4: should allow bookings that only touch at endpoints", () => {
    // Запрос с 11:00 (660) до 12:00 (720). Существующая бронь заканчивается в 660.
    const result = checkAvailability("r1", 660, 720, 480, dummyRoom, dummyBookings);
    expect(result.status).toBe("available"); // УПАДЕТ, если BUG-A активен
  });

  // ТЕСТ НА BUG-B (Мутация массива)
  it("AC5: should NOT mutate the original bookings array", () => {
    const originalBookings: Booking[] = [
      { id: "2", roomId: "r1", start: 800, end: 900, title: "Later", bookedBy: "Me" },
      { id: "1", roomId: "r1", start: 600, end: 660, title: "Earlier", bookedBy: "Me" }
    ];
    // Копируем оригинал для сравнения
    const copy = JSON.parse(JSON.stringify(originalBookings));
    
    // Вызываем функцию (она отсортирует массив на месте из-за BUG-B)
    checkAvailability("r1", 700, 750, 480, dummyRoom, originalBookings);
    
    // Проверяем, что порядок не изменился
    expect(originalBookings).toEqual(copy); // УПАДЕТ, если BUG-B активен
  });

  it("rejects a start time in the past", () => {
    const result = checkAvailability("r1", 420, 540, 480, dummyRoom, dummyBookings);
    expect(result).toEqual({ status: "unavailable", reasons: ["Start time must be in the future."] });
  });

  it("rejects a start time equal to the current time", () => {
    const result = checkAvailability("r1", 480, 540, 480, dummyRoom, dummyBookings);
    expect(result).toEqual({ status: "unavailable", reasons: ["Start time must be in the future."] });
  });

  it("rejects a reversed interval where end is before start", () => {
    const result = checkAvailability("r1", 840, 780, 480, dummyRoom, dummyBookings);
    expect(result).toEqual({ status: "unavailable", reasons: ["End time must be later than start time."] });
  });

  it("allows a booking of exactly 120 minutes", () => {
    const result = checkAvailability("r1", 840, 960, 480, dummyRoom, dummyBookings);
    expect(result).toEqual({ status: "available" });
  });

  it("rejects a booking of 121 minutes and explains how to meet the limit", () => {
    const result = checkAvailability("r1", 840, 961, 480, dummyRoom, dummyBookings);
    expect(result).toEqual({
      status: "unavailable",
      reasons: ["Shorten the time slot to 120 minutes or less."],
    });
  });

  it("rejects a zero-minute booking", () => {
    const result = checkAvailability("r1", 840, 840, 480, dummyRoom, dummyBookings);
    expect(result).toEqual({
      status: "unavailable",
      reasons: ["End time must be later than start time."],
    });
  });

  it("rejects any booking in a blocked room", () => {
    const blockedRoom = { ...dummyRoom, blocked: true };
    const result = checkAvailability("r1", 840, 900, 480, blockedRoom, dummyBookings);
    expect(result).toEqual({ status: "unavailable", reasons: ["Room is blocked."] });
  });

  it("rejects a booking that overlaps an existing booking", () => {
    const result = checkAvailability("r1", 630, 690, 480, dummyRoom, dummyBookings);
    expect(result).toEqual({ status: "unavailable", reasons: ["Overlaps with another booking."] });
  });

  it("allows a booking that ends exactly when an existing booking starts", () => {
    const result = checkAvailability("r1", 540, 600, 480, dummyRoom, dummyBookings);
    expect(result).toEqual({ status: "available" });
  });

  it("leaves frozen booking fixtures unchanged across repeated checks", () => {
    const frozenBookings = Object.freeze([
      Object.freeze({ id: "2", roomId: "r1", start: 800, end: 900, title: "Later", bookedBy: "Me" }),
      Object.freeze({ id: "1", roomId: "r1", start: 600, end: 660, title: "Earlier", bookedBy: "Me" })
    ]) as Booking[];
    const snapshot = JSON.stringify(frozenBookings);

    checkAvailability("r1", 700, 750, 480, dummyRoom, frozenBookings);
    checkAvailability("r1", 630, 690, 480, dummyRoom, frozenBookings);

    expect(JSON.stringify(frozenBookings)).toBe(snapshot);
  });
});
