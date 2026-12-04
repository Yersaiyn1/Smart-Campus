import { useMemo, useState } from "react";
import { CalendarClock, Clock, Building2, Search, RotateCcw } from "lucide-react";
import type { CheckResult } from "./types";
import { MAX_BOOKING_MINUTES } from "./types";
import { rooms, bookings } from "./data";
import { checkAvailability, labelToMinutes, minutesToLabel, REASON_TEXT } from "./lib";
import { findBookingViolations } from "./bookingRules";
import RoomSelector from "./RoomSelector";
import Timeline from "./Timeline";
import AvailabilityExplanation from "./AvailabilityExplanation";
import AvailabilityResult from "./AvailabilityResult";

const DEMO_ROOMS = rooms.filter((room) => room.id === "r1");

const TIME_OPTIONS: string[] = (() => {
  const opts: string[] = [];
  for (let m = 0; m <= 1440; m += 15) {
    opts.push(minutesToLabel(m));
  }
  return opts;
})();

function isValidClockInput(value: string): boolean {
  return /^\d{1,4}$/.test(value) && Number(value) <= 1439;
}

export default function App() {
  // Default current time: 13:30 (demonstrates AC1 "after current time")
  const [currentTime, setCurrentTime] = useState(810);
  const [clockInput, setClockInput] = useState("810");
  const clockValid = isValidClockInput(clockInput);
  const [roomId, setRoomId] = useState("r1");
  const [startLabel, setStartLabel] = useState("14:00");
  const [endLabel, setEndLabel] = useState("15:00");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [checked, setChecked] = useState(false);

  const selectedRoom = useMemo(() => rooms.find((r) => r.id === roomId), [roomId]);
  const startMin = labelToMinutes(startLabel);
  const endMin = labelToMinutes(endLabel);

  // live validation hints (don't block the check button — they inform the user)
  const violations = findBookingViolations(roomId, startMin, endMin, currentTime, selectedRoom, bookings);
  const hints = clockValid ? violations.map((rule) => REASON_TEXT[rule]) : [];

  const handleCheck = () => {
    setResult(checkAvailability(roomId, startMin, endMin, currentTime, selectedRoom, bookings));
    setChecked(true);
  };

  const handleReset = () => {
    setChecked(false);
    setResult(null);
    setClockInput(String(currentTime));
    setStartLabel("14:00");
    setEndLabel("15:00");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-sky-50/30 text-gray-900">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
            <CalendarClock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">Smart Campus Room Availability</h1>
            <p className="text-xs text-gray-500">Check whether a lecture hall or meeting room is free — no booking is created.</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
        {/* Current time control */}
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Clock className="h-4 w-4 text-sky-600" />
            Current time (simulated)
          </div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={1439}
              step={15}
              value={currentTime}
              onChange={(e) => {
                setClockInput(e.target.value);
                setCurrentTime(Number(e.target.value));
                setChecked(false);
              }}
              className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-gray-200 accent-sky-600 sm:w-48"
            />
            <input
              type="number"
              min={0}
              max={1439}
              value={clockInput}
              aria-label="Current time in minutes"
              aria-invalid={!clockValid}
              aria-describedby={clockValid ? undefined : "clock-error"}
              onChange={(e) => {
                const value = e.target.value;
                setClockInput(value);
                setChecked(false);
                if (isValidClockInput(value)) {
                  setCurrentTime(Number(value));
                }
              }}
              className="w-16 rounded-lg border border-gray-300 bg-white px-2 py-1 text-center text-sm font-semibold tabular-nums text-gray-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
              title="Current time in minutes (0–1439)"
            />
            <span className="min-w-[3rem] rounded-lg bg-sky-50 px-2 py-1 text-center text-sm font-semibold tabular-nums text-sky-700">
              {minutesToLabel(currentTime)}
            </span>
          </div>
        </div>

        {/* Room selector */}
        <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Building2 className="h-4 w-4 text-sky-600" /> Select a Room
          </h2>
          <RoomSelector rooms={DEMO_ROOMS} selectedId={roomId} onSelect={(id) => { setRoomId(id); setChecked(false); }} />
        </section>

        {/* Time inputs */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Clock className="h-4 w-4 text-sky-600" /> Requested Time Slot
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-gray-500">Start</span>
                <select
                  value={startLabel}
                  onChange={(e) => { setStartLabel(e.target.value); setChecked(false); }}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                >
                  {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-gray-500">End</span>
                <select
                  value={endLabel}
                  onChange={(e) => { setEndLabel(e.target.value); setChecked(false); }}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                >
                  {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </label>
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Duration: <span className="font-semibold tabular-nums">{Math.max(0, endMin - startMin)} min</span>
              {endMin - startMin > MAX_BOOKING_MINUTES && <span className="ml-1 font-semibold text-rose-600">(max {MAX_BOOKING_MINUTES})</span>}
            </p>

            {!clockValid && (
              <p id="clock-error" role="alert" className="mt-3 text-sm text-rose-700">
                Enter whole minutes from 0 to 1439 for the simulated clock.
              </p>
            )}

            {/* live hints */}
            {hints.length > 0 && (
              <ul className="mt-3 space-y-1 rounded-lg bg-amber-50 p-3">
                {hints.map((h, i) => (
                  <li key={i} className="text-xs text-amber-700">• {h}</li>
                ))}
              </ul>
            )}

            <div className="mt-4 flex gap-2">
              <button
                onClick={handleCheck}
                disabled={!clockValid}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-sky-700 active:scale-[0.98] disabled:opacity-50"
              >
                <Search className="h-4 w-4" /> Check Availability
              </button>
              <button
                onClick={handleReset}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-600 transition-all hover:bg-gray-50 active:scale-[0.98]"
              >
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
            </div>

            <AvailabilityResult result={result} checked={checked} />
            {checked && result && selectedRoom && (
              <AvailabilityExplanation
                key={JSON.stringify([roomId, startLabel, endLabel, currentTime])}
                input={{
                  roomLabel: selectedRoom.name,
                  startTime: startLabel,
                  endTime: endLabel,
                  isAvailable: result.status === "available",
                  reasonCode: violations[0] ?? "available",
                }}
              />
            )}
          </div>

          {/* Timeline */}
          <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
            <Timeline
              room={selectedRoom}
              bookings={bookings}
              candidateStart={startMin < endMin ? startMin : null}
              candidateEnd={startMin < endMin ? endMin : null}
            />
          </div>
        </section>

        {/* Bookings table */}
        <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
          <h2 className="mb-3 text-sm font-semibold text-gray-700">
            Existing Bookings {selectedRoom ? `for ${selectedRoom.name}` : ""}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-400">
                  <th className="pb-2 pr-4 font-medium">Title</th>
                  <th className="pb-2 pr-4 font-medium">Time</th>
                  <th className="pb-2 font-medium">Booked by</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(selectedRoom
                  ? bookings.filter((b) => b.roomId === selectedRoom.id)
                  : bookings
                ).map((b) => {
                  const r = rooms.find((rm) => rm.id === b.roomId);
                  return (
                    <tr key={b.id} className="py-1">
                      <td className="py-2 pr-4 font-medium text-gray-800">{b.title}</td>
                      <td className="py-2 pr-4 tabular-nums text-gray-600">
                        {minutesToLabel(b.start)}–{minutesToLabel(b.end)}
                      </td>
                      <td className="py-2 text-gray-600">
                        {b.bookedBy}
                        {!selectedRoom && r && <span className="ml-1 text-xs text-gray-400">({r.name})</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-gray-400">
            Existing bookings are sample data. No booking is created or modified by checking availability.
          </p>
        </section>
      </main>
    </div>
  );
}
