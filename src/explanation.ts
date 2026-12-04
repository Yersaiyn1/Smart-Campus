import type { BookingRule } from "./bookingRules";
import { REASON_TEXT } from "./lib";

const explanations: Record<BookingRule | "available", string> = {
  available: "The room is free for the selected time.",
  invalidStart: "Choose a valid start time.",
  invalidEnd: "Choose a valid end time.",
  endBeforeStart: "Choose an end time after the start time.",
  startInPast: "Choose a start time later than the current time.",
  tooLong: "Choose a shorter time slot.",
  roomBlocked: "This room is currently blocked.",
  overlap: "The selected time overlaps an existing booking.",
};

export interface ExplanationInput {
  roomLabel: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  reasonCode: BookingRule | "available";
}

export type ExplanationOutput = { explanation: string };
type Adapter = (input: ExplanationInput, signal: AbortSignal) => Promise<unknown>;

export const mockAdapter: Adapter = async (input) => ({
  explanation: explanations[input.reasonCode],
});

const timeLabel = /^(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)$/;

export async function explainAvailability(
  input: ExplanationInput,
  adapter: Adapter | null = mockAdapter,
  timeoutMs = 1500,
): Promise<ExplanationOutput & { source: "mock" | "fallback" }> {
  if (
    !input ||
    typeof input.roomLabel !== "string" ||
    input.roomLabel.length > 80 ||
    !/^[\p{L}\p{N}][\p{L}\p{N} .&-]*$/u.test(input.roomLabel.trim()) ||
    typeof input.startTime !== "string" ||
    !timeLabel.test(input.startTime) ||
    typeof input.endTime !== "string" ||
    !timeLabel.test(input.endTime) ||
    typeof input.isAvailable !== "boolean" ||
    typeof input.reasonCode !== "string" ||
    !Object.prototype.hasOwnProperty.call(explanations, input.reasonCode) ||
    input.isAvailable !== (input.reasonCode === "available")
  ) {
    throw new TypeError("Invalid explanation input.");
  }

  const expected = explanations[input.reasonCode];
  const fallback = {
    source: "fallback" as const,
    explanation: input.reasonCode === "available"
      ? "The availability check found a free slot."
      : REASON_TEXT[input.reasonCode],
  };

  if (!adapter) return fallback;

  const context: ExplanationInput = {
    roomLabel: input.roomLabel.trim(),
    startTime: input.startTime,
    endTime: input.endTime,
    isAvailable: input.isAvailable,
    reasonCode: input.reasonCode,
  };
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error("Explanation timed out."));
        controller.abort();
      }, timeoutMs);
    });
    const output = await Promise.race([adapter(context, controller.signal), deadline]);
    // Only accept the approved wording for this reason. Shape checks alone
    // cannot establish that a free-form explanation agrees with the checker.
    if (
      typeof output !== "object" ||
      output === null ||
      Array.isArray(output) ||
      Object.keys(output).length !== 1 ||
      !Object.prototype.hasOwnProperty.call(output, "explanation") ||
      !("explanation" in output) ||
      output.explanation !== expected
    ) return fallback;

    return { source: "mock", explanation: expected };
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}
