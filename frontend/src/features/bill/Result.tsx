import type { Bill } from "./bill";
import { rupees, shares, totals } from "./sums";

function Shares({ bill }: { bill: Bill }) {
  const unticked = bill.dishes.filter((d) => d.who.length === 0).map((d) => d.name);
  if (unticked.length > 0) {
    return (
      <p role="status" className="note">
        Nobody is ticked for {unticked.join(", ")}. Tick someone or remove the dish to see the
        shares.
      </p>
    );
  }
  const missing =
    bill.people.length === 0
      ? bill.dishes.length === 0
        ? "Add people and dishes"
        : "Add people"
      : bill.dishes.length === 0
        ? "Add a dish"
        : "";
  if (missing) return <p className="my-1.5 text-soft">{missing} to see what each one pays.</p>;
  return (
    <ul>
      {shares(bill).map((share) => (
        <li key={share.id} className="flex items-center gap-2 border-t border-line py-2.5 text-[17px]">
          <span className="min-w-0 flex-1">{share.name}</span>
          <strong className="text-[19px] whitespace-nowrap tabular-nums">{rupees(share.pay)}</strong>
        </li>
      ))}
    </ul>
  );
}

export function Result({ bill }: { bill: Bill }) {
  const { food, tax, tip, total } = totals(bill);
  return (
    <section className="card" aria-live="polite">
      <h2 className="card-title">Who pays what</h2>
      <Shares bill={bill} />
      <dl className="mt-2.5 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 rounded-lg bg-brand-soft px-3 py-2.5 tabular-nums *:even:text-right">
        <dt>Food</dt>
        <dd>{rupees(food)}</dd>
        <dt>Tax</dt>
        <dd>{rupees(tax)}</dd>
        <dt>Tip</dt>
        <dd>{rupees(tip)}</dd>
        <dt className="border-t border-line pt-1.5 text-lg font-bold">Total</dt>
        <dd className="border-t border-line pt-1.5 text-lg font-bold">{rupees(total)}</dd>
      </dl>
    </section>
  );
}
