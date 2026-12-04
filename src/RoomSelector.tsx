import { Lock, Users, MapPin } from "lucide-react";
import type { Room } from "./types";
import { bookings as allBookings } from "./data";
import { minutesToLabel } from "./lib";

interface Props {
  rooms: Room[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export default function RoomSelector({ rooms, selectedId, onSelect }: Props) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {rooms.map((room) => {
        const isSelected = room.id === selectedId;
        const roomBookings = allBookings.filter((b) => b.roomId === room.id);

        return (
          <button
            key={room.id}
            onClick={() => onSelect(room.id)}
            className={[
              "group relative rounded-xl border p-3 text-left transition-all",
              room.blocked
                ? isSelected
                  ? "border-amber-400 bg-amber-50 ring-2 ring-amber-200"
                  : "border-gray-200 bg-gray-50 hover:border-amber-300 hover:bg-amber-50/40"
                : isSelected
                  ? "border-sky-500 bg-sky-50 ring-2 ring-sky-200"
                  : "border-gray-200 bg-white hover:border-sky-300 hover:bg-sky-50/40",
            ].join(" ")}
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-900">{room.name}</span>
              {room.blocked && (
                <span className="flex items-center gap-1 text-xs font-medium text-amber-600">
                  <Lock className="h-3 w-3" /> Blocked
                </span>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-500">
              <span className="flex items-center gap-0.5">
                <MapPin className="h-3 w-3" /> {room.building}
              </span>
              <span className="flex items-center gap-0.5">
                <Users className="h-3 w-3" /> {room.capacity}
              </span>
            </div>
            {roomBookings.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {roomBookings.map((b) => (
                  <span
                    key={b.id}
                    className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600"
                  >
                    {minutesToLabel(b.start)}–{minutesToLabel(b.end)}
                  </span>
                ))}
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
