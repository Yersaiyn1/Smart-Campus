// WARNING: DO NOT USE REAL PERSONAL DATA. This file is for fictional demo purposes only.
import type { Room, Booking } from "./types";

export const rooms: Room[] = [
  { id: "r1", name: "Harper 101",    building: "Harper Hall",     capacity: 40, blocked: false },
  { id: "r2", name: "Harper 202",    building: "Harper Hall",     capacity: 25, blocked: false },
  { id: "r3", name: "Science 340",   building: "Science Block",   capacity: 60, blocked: false },
  { id: "r4", name: "Science 410",   building: "Science Block",   capacity: 18, blocked: true  },
  { id: "r5", name: "Library Conf.", building: "Main Library",    capacity: 12, blocked: false },
  { id: "r6", name: "Arts 220",      building: "Arts & Humanities", capacity: 30, blocked: false },
];

export const bookings: Booking[] = [
  { id: "b1", roomId: "r1", start: 510, end: 570, title: "CS 201 Lecture",        bookedBy: "Prof. Lin" },
  { id: "b2", roomId: "r1", start: 720, end: 780, title: "Faculty Meeting",       bookedBy: "Dean Office" },
  { id: "b3", roomId: "r2", start: 600, end: 660, title: "Study Group",           bookedBy: "Student Union" },
  { id: "b4", roomId: "r3", start: 540, end: 600, title: "Physics Lab",           bookedBy: "Prof. Okafor" },
  { id: "b5", roomId: "r3", start: 900, end: 960, title: "Guest Lecture",         bookedBy: "Dept. Chair" },
  { id: "b6", roomId: "r5", start: 660, end: 720, title: "Editorial Board",       bookedBy: "Campus Press" },
  { id: "b7", roomId: "r6", start: 840, end: 930, title: "Drama Rehearsal",       bookedBy: "Arts Dept." },
  { id: "b8", roomId: "r6", start: 1020, end: 1080, title: "Painting Workshop",   bookedBy: "Ms. Rivera" },
];

export const DAY_START = 7 * 60;   // 07:00 — earliest display
export const DAY_END   = 22 * 60;  // 22:00 — latest display
