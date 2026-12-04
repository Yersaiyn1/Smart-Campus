export interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  blocked: boolean;
}

export interface Booking {
  id: string;
  roomId: string;
  start: number; // minutes from midnight
  end: number;   // minutes from midnight
  title: string;
  bookedBy: string;
}

export type CheckResult =
  | { status: "available" }
  | { status: "unavailable"; reasons: string[] };

export const MINUTES_PER_DAY = 1440;
export const MAX_BOOKING_MINUTES = 120;
