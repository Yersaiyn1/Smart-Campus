import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import type { CheckResult } from "./types";

interface Props {
  result: CheckResult | null;
  checked: boolean;
}

export default function AvailabilityResult({ result, checked }: Props) {
  if (!checked || !result) return null;

  if (result.status === "available") {
    return (
      <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 animate-[fadeIn_0.2s_ease-out]">
        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
        <div>
          <p className="font-semibold text-emerald-900">Available</p>
          <p className="text-sm text-emerald-700">
            This room is free for the requested time slot. No bookings were modified.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 animate-[fadeIn_0.2s_ease-out]">
      <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
      <div className="min-w-0">
        <p className="font-semibold text-rose-900">Unavailable</p>
        <ul className="mt-1 space-y-1">
          {result.reasons.map((r, i) => (
            <li key={i} className="flex items-start gap-1.5 text-sm text-rose-700">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
              <span>{r}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
