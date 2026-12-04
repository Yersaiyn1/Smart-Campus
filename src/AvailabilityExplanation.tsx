import { useState } from "react";
import { explainAvailability } from "./explanation";
import type { ExplanationInput } from "./explanation";

export default function AvailabilityExplanation({ input }: { input: ExplanationInput }) {
  const [output, setOutput] = useState<Awaited<ReturnType<typeof explainAvailability>>>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function handleExplain() {
    setPending(true);
    setError(false);
    setOutput(undefined);
    try {
      setOutput(await explainAvailability(input));
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <button type="button" onClick={handleExplain} disabled={pending}
        className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-sky-800 ring-1 ring-slate-300 disabled:opacity-50">
        {pending ? "Generating explanation…" : "Explain availability"}
      </button>
      <div role="status" className="text-sm text-slate-700">
        {error && <p className="mt-2">Check the room and time inputs before requesting an explanation.</p>}
        {output && (
          <div className="mt-3">
            <p className="font-semibold">
              {output.source === "mock" ? "Generated explanation (mock)" : "Rule-based explanation (fallback)"}
            </p>
            <p>{output.explanation}</p>
          </div>
        )}
      </div>
    </div>
  );
}
