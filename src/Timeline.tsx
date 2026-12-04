import { useMemo } from "react";
import type { Room, Booking } from "./types";
import { minutesToLabel } from "./lib";
import { DAY_START, DAY_END } from "./data";

interface Props {
  room: Room | undefined;
  bookings: Booking[];
  candidateStart: number | null;
  candidateEnd: number | null;
}

const HOURS = Array.from({ length: DAY_END / 60 - DAY_START / 60 + 1 }, (_, i) => DAY_START + i * 60);

export default function Timeline({ room, bookings, candidateStart, candidateEnd }: Props) {
  const roomBookings = useMemo(
    () => (room ? bookings.filter((b) => b.roomId === room.id) : []),
    [room, bookings]
  );

  const range = DAY_END - DAY_START;

  const pct = (min: number) => ((min - DAY_START) / range) * 100;

  const candidateLeft = candidateStart !== null ? pct(candidateStart) : null;
  const candidateWidth =
    candidateStart !== null && candidateEnd !== null && candidateEnd > candidateStart
      ? pct(candidateEnd) - pct(candidateStart)
      : null;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">
          Today's Schedule {room && !room.blocked ? `— ${room.name}` : ""}
        </h3>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-sky-400" /> Existing
          </span>
          {candidateWidth !== null && (
            <span className="flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-400 ring-1 ring-amber-500" /> Requested
            </span>
          )}
        </div>
      </div>

      {/* hour labels */}
      <div className="relative mb-1 h-4">
        {HOURS.filter((_, i) => i % 2 === 0).map((h) => (
          <span
            key={h}
            className="absolute -translate-x-1/2 text-[10px] font-medium text-gray-400"
            style={{ left: `${pct(h)}%` }}
          >
            {minutesToLabel(h)}
          </span>
        ))}
      </div>

      {/* track */}
      <div className="relative h-10 rounded-lg bg-gray-100 overflow-hidden">
        {/* hour gridlines */}
        {HOURS.map((h) => (
          <div
            key={h}
            className="absolute top-0 bottom-0 w-px bg-gray-200"
            style={{ left: `${pct(h)}%` }}
          />
        ))}

        {/* existing bookings */}
        {roomBookings.map((b) => (
          <div
            key={b.id}
            className="absolute top-1 bottom-1 rounded-md bg-sky-400/80 px-1 flex items-center overflow-hidden"
            style={{ left: `${pct(b.start)}%`, width: `${pct(b.end) - pct(b.start)}%` }}
            title={`${b.title} (${minutesToLabel(b.start)}–${minutesToLabel(b.end)})`}
          >
            <span className="truncate text-[9px] font-medium text-white">{b.title}</span>
          </div>
        ))}

        {/* candidate interval */}
        {candidateLeft !== null && candidateWidth !== null && (
          <div
            className="absolute top-1 bottom-1 rounded-md border-2 border-amber-500 bg-amber-300/50"
            style={{ left: `${candidateLeft}%`, width: `${candidateWidth}%` }}
          />
        )}
      </div>
    </div>
  );
}
