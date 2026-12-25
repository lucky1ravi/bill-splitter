import { useState } from "react";
import { type Bill, type Dish, length, MAX_DISHES, removeDish, shareOf } from "./bill";
import { Icon } from "./People";
import { rupees } from "./sums";
import { useRemovePause } from "./useRemovePause";

type Props = {
  bill: Bill;
  onChange: (next: Bill) => void;
  onAdd: () => void;
  onChangeDish: (at: number) => void;
  /** False if another tab changed the bill. The change that was tried is then dropped. */
  isCurrent?: () => boolean;
};

export function Dishes({ bill, onChange, onAdd, onChangeDish, isCurrent = () => true }: Props) {
  // How often "Add dish" was refused. The key makes a repeated message flash again.
  const [refused, setRefused] = useState(0);
  const mayRemove = useRemovePause();

  function remove(at: number) {
    if (!mayRemove() || !isCurrent()) return;
    setRefused(0);
    onChange(removeDish(bill, at));
  }

  function add() {
    if (bill.dishes.length < MAX_DISHES) return onAdd();
    if (isCurrent()) setRefused((n) => n + 1);
  }

  const numbersDiffer = (dish: Dish) => new Set(dish.who.map((id) => shareOf(dish, id))).size > 1;

  function sharers(dish: Dish) {
    if (dish.who.length === 0) return <b>Nobody ticked</b>;
    const numbered = numbersDiffer(dish);
    if (!numbered && dish.who.length === bill.people.length && dish.who.length > 6) {
      return `All ${dish.who.length} people`;
    }
    return bill.people
      .filter((p) => dish.who.includes(p.id))
      .map((p) => (numbered ? `${p.name} ×${shareOf(dish, p.id)}` : p.name))
      .join(", ");
  }

  function row(dish: Dish, at: number) {
    const list = sharers(dish);
    // A long list with numbers gets the whole row, below the name and the price.
    const wide = numbersDiffer(dish) && typeof list === "string" && length(list) > 40;
    const who = <span className={`block text-sm text-soft ${wide ? "basis-full" : ""}`}>{list}</span>;
    const price = <b className="whitespace-nowrap tabular-nums">{rupees(dish.price)}</b>;
    const buttons = (
      <>
        <button
          type="button"
          className="btn btn-icon"
          aria-label={`Change ${dish.name}`}
          onClick={() => {
            setRefused(0);
            onChangeDish(at);
          }}
        >
          <Icon path="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />
        </button>
        <button
          type="button"
          className="btn btn-icon"
          aria-label={`Remove ${dish.name}`}
          onClick={() => remove(at)}
        >
          <Icon path="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
        </button>
      </>
    );
    return (
      // Dishes have no number of their own; a row holds nothing that could move with it.
      <li
        key={at}
        className={`flex items-center gap-2 border-t border-line py-1.5 ${wide ? "flex-wrap" : ""}`}
      >
        <div className="min-w-0 flex-1">
          {dish.name}
          {!wide && who}
          {!wide && price}
        </div>
        {wide && price}
        {wide && who}
        {/* In the same place in both layouts: new buttons would lose the focus that a save gives back. */}
        <div className="ml-auto flex gap-2">{buttons}</div>
      </li>
    );
  }

  return (
    <section className="card">
      <h2 className="card-title">
        Dishes{" "}
        <small className="text-sm font-normal whitespace-nowrap text-soft">
          {bill.dishes.length} of {MAX_DISHES}
        </small>
      </h2>
      {bill.dishes.length === 0 && <p className="my-1.5 text-soft">No dishes yet.</p>}
      <button
        type="button"
        className={`btn mb-2 w-full ${bill.people.length ? "btn-primary" : ""}`}
        onClick={add}
      >
        Add dish
      </button>
      {refused > 0 && bill.dishes.length >= MAX_DISHES && (
        <p key={refused} role="alert" className="error mb-2">
          A bill holds up to {MAX_DISHES} dishes. No dish was added.
        </p>
      )}
      <ul>{bill.dishes.map(row)}</ul>
    </section>
  );
}
