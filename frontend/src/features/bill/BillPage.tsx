import { useState } from "react";
import { type Bill, type Dish, saveDish } from "./bill";
import { openBill, saveBill } from "./billStore";
import { Dishes } from "./Dishes";
import { DishSheet } from "./DishSheet";
import { People } from "./People";
import { Result } from "./Result";

export function BillPage() {
  const [opened] = useState(openBill);
  const [bill, setBill] = useState(opened.bill);
  const [unreadable, setUnreadable] = useState(opened.unreadable);

  // The open dish form: for a new dish, or for the dish at this place in the list.
  const [sheet, setSheet] = useState<{ at?: number } | null>(null);

  function change(next: Bill) {
    saveBill(next);
    setBill(next);
    setUnreadable(false);
  }

  function keepDish(dish: Dish) {
    change(saveDish(bill, dish, sheet?.at));
    setSheet(null);
  }

  return (
    <>
      <header className="bg-brand text-white" inert={sheet !== null}>
        <div className="mx-auto flex max-w-[960px] items-center gap-2.5 px-4 py-2.5">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M5 3l2.3 1.5L9.7 3 12 4.5 14.3 3l2.4 1.5L19 3v18l-2.3-1.5L14.3 21 12 19.5 9.7 21l-2.4-1.5L5 21zM8.5 9h7M8.5 13h7" />
          </svg>
          <h1 className="flex-1 text-[21px] font-bold">Bill Splitter</h1>
        </div>
      </header>
      <main className="mx-auto max-w-[960px] px-4 pt-3.5 pb-8" inert={sheet !== null}>
        {unreadable && (
          <p role="status" className="note mb-3.5">
            The saved bill could not be read. This is a new, empty bill.
          </p>
        )}
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-3.5 min-[800px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] min-[800px]:gap-5">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3.5">
            <People bill={bill} onChange={change} />
            <Dishes
              bill={bill}
              onChange={change}
              onAdd={() => setSheet({})}
              onChangeDish={(at) => setSheet({ at })}
            />
          </div>
          <div className="min-[800px]:sticky min-[800px]:top-3">
            <Result bill={bill} />
          </div>
        </div>
        <footer className="mt-4.5 text-center text-sm text-soft">
          Your bill stays on this phone until you clear it. Once open, this page works without
          internet.
        </footer>
      </main>
      {sheet && (
        <DishSheet
          people={bill.people}
          dish={sheet.at === undefined ? undefined : bill.dishes[sheet.at]}
          onSave={keepDish}
          onCancel={() => setSheet(null)}
        />
      )}
    </>
  );
}
