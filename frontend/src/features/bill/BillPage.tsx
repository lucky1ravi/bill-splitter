import { Fragment, useEffect, useRef, useState } from "react";
import { type Bill, type Dish, emptyBill, saveDish } from "./bill";
import { clearBill, openBill, saveBill, takeOver } from "./billStore";
import { ClearDialog } from "./ClearDialog";
import { Dishes } from "./Dishes";
import { DishSheet } from "./DishSheet";
import { People } from "./People";
import { type Rate, Rates } from "./Rates";
import { Result } from "./Result";

const NOTES = {
  unreadable: "The saved bill could not be read. This is a new, empty bill.",
  changed:
    "The bill had changed in another tab, so your last change was not made. This is the saved bill.",
  cleared: "The bill was cleared in another tab, so your last change was not made.",
  erased: "The bill is cleared.",
  notErased:
    "The saved bill could not be erased. It may come back when you open the page again.",
};

export function BillPage() {
  const [opened] = useState(openBill);
  const [bill, setBill] = useState(opened.bill);
  const [note, setNote] = useState<keyof typeof NOTES | null>(
    opened.unreadable ? "unreadable" : null,
  );
  // False while the browser refuses to read or save the bill.
  const [kept, setKept] = useState(!opened.noRead);
  // Percentages that are being typed. The result follows them before they are saved.
  const [preview, setPreview] = useState<Partial<Record<Rate, number>>>({});
  // Counts takeovers of another tab's bill and clears. As a key, it builds the whole page anew.
  const [rebuilds, setRebuilds] = useState(0);
  const noteLine = useRef<HTMLParagraphElement>(null);

  // The message of a takeover or a clear must be in view, wherever the person was.
  useEffect(() => {
    if (rebuilds > 0) noteLine.current?.scrollIntoView?.({ block: "nearest" });
  }, [rebuilds]);

  // The open dish form: for a new dish, or for the dish at this place in the list.
  const [sheet, setSheet] = useState<{ at?: number } | null>(null);
  // Whether the page asks to confirm "Clear".
  const [asking, setAsking] = useState(false);
  const covered = sheet !== null || asking;

  function change(next: Bill) {
    setKept(saveBill(next));
    setBill(next);
    setNote(null);
  }

  /** Called before every change. Another tab's bill replaces this one, and the change is dropped. */
  function isCurrent() {
    const newer = takeOver();
    if (!newer) return true;
    replace(newer.bill, newer.unreadable ? "unreadable" : newer.cleared ? "cleared" : "changed");
    return false;
  }

  /** Shows another bill on a page built anew, so that nothing typed or open acts on it. */
  function replace(next: Bill, why: keyof typeof NOTES) {
    setBill(next);
    setNote(why);
    setSheet(null);
    setAsking(false);
    setPreview({});
    setRebuilds((n) => n + 1);
  }

  function clear() {
    if (!isCurrent()) return;
    replace(emptyBill(), clearBill() ? "erased" : "notErased");
  }

  function keepDish(dish: Dish) {
    change(saveDish(bill, dish, sheet?.at));
    setSheet(null);
  }

  return (
    <Fragment key={rebuilds}>
      <header className="bg-brand text-white" inert={covered}>
        <div className="mx-auto flex max-w-[960px] items-center gap-2.5 px-4 py-2.5">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M5 3l2.3 1.5L9.7 3 12 4.5 14.3 3l2.4 1.5L19 3v18l-2.3-1.5L14.3 21 12 19.5 9.7 21l-2.4-1.5L5 21zM8.5 9h7M8.5 13h7" />
          </svg>
          <h1 className="flex-1 text-[21px] font-bold">Bill Splitter</h1>
          <button
            type="button"
            className="btn border-white bg-transparent text-white"
            onClick={() => setAsking(true)}
          >
            Clear
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-[960px] px-4 pt-3.5 pb-8" inert={covered}>
        {!kept && (
          <p role="status" className="note mb-3.5">
            This browser can’t save the bill, so it will not be kept after you close the page. You
            can still use it.
          </p>
        )}
        {note && (
          <p ref={noteLine} role="status" className="note mb-3.5">
            {NOTES[note]}
          </p>
        )}
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-3.5 min-[800px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] min-[800px]:gap-5">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3.5">
            <People bill={bill} onChange={change} isCurrent={isCurrent} />
            <Dishes
              bill={bill}
              onChange={change}
              onAdd={() => setSheet({})}
              onChangeDish={(at) => setSheet({ at })}
              isCurrent={isCurrent}
            />
            <Rates
              bill={bill}
              onPreview={(rate, value) => setPreview((typed) => ({ ...typed, [rate]: value }))}
              onAccept={(rate, value) => change({ ...bill, [rate]: value })}
              isCurrent={isCurrent}
            />
          </div>
          <div className="min-[800px]:sticky min-[800px]:top-3">
            <Result bill={{ ...bill, tax: preview.tax ?? bill.tax, tip: preview.tip ?? bill.tip }} />
          </div>
        </div>
        <footer className="mt-4.5 text-center text-sm text-soft">
          {kept && "Your bill stays on this phone until you clear it. "}Once open, this page works
          without internet.
        </footer>
      </main>
      {sheet && (
        <DishSheet
          people={bill.people}
          dish={sheet.at === undefined ? undefined : bill.dishes[sheet.at]}
          onSave={keepDish}
          onCancel={() => setSheet(null)}
          isCurrent={isCurrent}
        />
      )}
      {asking && <ClearDialog onClear={clear} onCancel={() => setAsking(false)} />}
    </Fragment>
  );
}
