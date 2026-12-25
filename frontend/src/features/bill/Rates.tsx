import { useEffect, useRef, useState } from "react";
import { type Bill, MAX_RATE } from "./bill";
import { hundredths } from "./sums";

export type Rate = "tax" | "tip";

type Props = {
  bill: Bill;
  /** A valid percent that is being typed and not yet accepted, or nothing. */
  onPreview: (rate: Rate, value?: number) => void;
  onAccept: (rate: Rate, value: number) => void;
  /** False if another tab changed the bill. The change that was tried is then dropped. */
  isCurrent: () => boolean;
};

/** The typed percent in hundredths, or null if it can't be used. An emptied field counts as 0. */
function percent(text: string) {
  const value = text.trim() === "" ? 0 : hundredths(text.trim());
  return value !== null && value <= MAX_RATE ? value : null;
}

export function Rates(props: Props) {
  return (
    <section className="card">
      <h2 className="card-title">Tax and tip</h2>
      <div className="grid grid-cols-2 items-start gap-3">
        <RateField rate="tax" label="Tax" {...props} />
        <RateField rate="tip" label="Tip" {...props} />
      </div>
      <p className="my-1.5 text-soft">Both are worked out on the food total.</p>
    </section>
  );
}

function RateField({ rate, label, bill, onPreview, onAccept, isCurrent }: Props & { rate: Rate; label: string }) {
  // What is in the field while it differs from the saved percent: being typed, or refused.
  const [typed, setTyped] = useState<string | null>(null);
  const [refused, setRefused] = useState(false);
  const [tries, setTries] = useState(0);
  // The text that was typed and is not yet accepted or refused.
  const pending = useRef<string | null>(null);
  const saved = bill[rate];

  function type(text: string) {
    pending.current = text;
    setTyped(text);
    onPreview(rate, percent(text) ?? undefined);
  }

  function accept() {
    const text = pending.current;
    if (text === null) return;
    pending.current = null;
    onPreview(rate);
    const value = percent(text);
    if (value !== saved && !isCurrent()) return;
    if (value === null) {
      setRefused(true);
      setTries((n) => n + 1);
      return;
    }
    setTyped(null);
    setRefused(false);
    if (value !== saved) onAccept(rate, value);
  }

  // Closing or leaving the page counts as leaving the field. Added anew each time, to see the newest bill.
  useEffect(() => {
    const hidden = () => document.visibilityState === "hidden" && accept();
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("pagehide", accept);
    return () => {
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pagehide", accept);
    };
  });

  return (
    <div className="min-w-0">
      <label htmlFor={rate} className="label">
        {label} (%)
      </label>
      <input
        id={rate}
        inputMode="decimal"
        autoComplete="off"
        value={typed ?? String(saved / 100)}
        aria-invalid={refused || undefined}
        onChange={(e) => type(e.target.value)}
        onBlur={accept}
        onKeyDown={(e) => e.key === "Enter" && accept()}
      />
      {refused && (
        // The key makes a repeated message flash again.
        <p key={tries} role="alert" className="error">
          Enter 0 to 100, up to 2 decimals. {label} stays {saved / 100}%.
        </p>
      )}
    </div>
  );
}
