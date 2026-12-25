import { useEffect, useRef, useState } from "react";

type Props = {
  onClear: () => void;
  onCancel: () => void;
};

export function ClearDialog({ onClear, onCancel }: Props) {
  const dialog = useRef<HTMLDivElement>(null);
  const [opener] = useState(() => document.activeElement);

  // The focus moves into the dialog, and goes back to where it was when the dialog closes.
  useEffect(() => {
    dialog.current?.focus();
    return () => (opener as HTMLElement | null)?.focus();
  }, [opener]);

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/55 min-[600px]:items-center">
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="clear-title"
        aria-describedby="clear-text"
        tabIndex={-1}
        className="max-h-[calc(100dvh-40px)] w-full max-w-[460px] overflow-auto rounded-t-[14px] bg-white px-4 py-4.5 min-[600px]:rounded-[14px]"
        onKeyDown={(e) => e.key === "Escape" && onCancel()}
      >
        <h2 id="clear-title" className="mb-2 text-[19px] font-bold">
          Clear the bill?
        </h2>
        <p id="clear-text">All names, dishes, tax and tip will be erased for good.</p>
        <div className="mt-4 flex gap-2 *:flex-1">
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={onClear}>
            Yes, clear the bill
          </button>
        </div>
      </div>
    </div>
  );
}
