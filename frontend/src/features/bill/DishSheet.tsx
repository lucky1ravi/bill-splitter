import { type FormEvent, useEffect, useRef, useState } from "react";
import { type Dish, type DishProblems, dishProblems, makeDish, MAX_SHARES, type Person, shareOf } from "./bill";
import { hundredths, shareNumber } from "./sums";

type Props = {
  people: Person[];
  /** The dish to change, or nothing for a new one. */
  dish?: Dish;
  onSave: (dish: Dish) => void;
  onCancel: () => void;
  /** False if another tab changed the bill. The change that was tried is then dropped. */
  isCurrent?: () => boolean;
};

export function DishSheet({ people, dish, onSave, onCancel, isCurrent = () => true }: Props) {
  const [name, setName] = useState(dish?.name ?? "");
  const [price, setPrice] = useState(dish ? String(dish.price / 100) : "");
  const [who, setWho] = useState(dish?.who ?? []);
  // The number of shares of each ticked person, as typed.
  const [typed, setTyped] = useState<Record<number, string>>(() =>
    Object.fromEntries(dish?.who.map((id) => [id, String(shareOf(dish, id))]) ?? []),
  );
  // Every tick sets a text, so only a person who isn't ticked has none.
  const textOf = (id: number) => typed[id] ?? "";
  const [problems, setProblems] = useState<DishProblems>({});
  const [tries, setTries] = useState(0);
  const sheet = useRef<HTMLDivElement>(null);
  const [opener] = useState(() => document.activeElement);

  // The focus moves into the sheet, and goes back to where it was when the sheet closes.
  useEffect(() => {
    sheet.current?.focus();
    return () => (opener as HTMLElement | null)?.focus();
  }, [opener]);

  function tick(id: number) {
    setWho(who.includes(id) ? who.filter((w) => w !== id) : [...who, id]);
    setTyped({ ...typed, [id]: "1" });
    setProblems({ ...problems, who: undefined, shares: undefined });
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!isCurrent()) return;
    const typedName = name.trim();
    const paise = hundredths(price.trim());
    const found = dishProblems(typedName, paise, who, who.map((id) => shareNumber(textOf(id))));
    if (paise === null || Object.keys(found).length > 0) {
      setProblems(found);
      setTries((n) => n + 1);
      return;
    }
    onSave(makeDish(typedName, paise, who, (id) => Number(textOf(id))));
  }

  // The key makes a repeated message flash again. It names the field, as siblings can't share a key.
  const error = (field: keyof DishProblems, text = problems[field]) =>
    text && (
      <p key={`${field}-${tries}`} role="alert" className="error">
        {text}
      </p>
    );

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/55 min-[600px]:items-center">
      <div
        ref={sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dish-title"
        tabIndex={-1}
        className="flex max-h-[calc(100dvh-40px)] w-full max-w-[460px] flex-col overflow-hidden rounded-t-[14px] bg-white min-[600px]:rounded-[14px]"
        onKeyDown={(e) => e.key === "Escape" && onCancel()}
      >
        <form noValidate onSubmit={save} className="flex min-h-0 flex-col">
          <div className="min-h-0 overflow-y-auto px-4 pt-4.5 pb-3">
            <h2 id="dish-title" className="mb-2 text-[19px] font-bold">
              {dish ? "Change dish" : "Add a dish"}
            </h2>
            <label htmlFor="dish-name" className="label">
              Dish name
            </label>
            <input
              id="dish-name"
              autoComplete="off"
              value={name}
              aria-invalid={problems.name ? true : undefined}
              onChange={(e) => setName(e.target.value)}
            />
            <label htmlFor="price" className="label">
              Price (₹)
            </label>
            <input
              id="price"
              inputMode="decimal"
              autoComplete="off"
              value={price}
              aria-invalid={problems.price ? true : undefined}
              onChange={(e) => setPrice(e.target.value)}
            />
            <fieldset className="mt-3 min-w-0">
              <legend className="mb-1.5 flex w-full justify-between gap-2 text-sm font-semibold">
                Who shared it
                {who.length > 0 && <span className="font-normal text-soft">Shares (1 to {MAX_SHARES})</span>}
              </legend>
              <div className="grid gap-2">
                {people.map((person) => (
                  <div key={person.id} className="grid grid-cols-[minmax(0,1fr)_68px] items-center gap-2">
                    <button
                      type="button"
                      className="btn chip"
                      aria-pressed={who.includes(person.id)}
                      onClick={() => tick(person.id)}
                    >
                      {person.name}
                    </button>
                    {who.includes(person.id) && (
                      <input
                        aria-label={`Shares for ${person.name}`}
                        inputMode="numeric"
                        autoComplete="off"
                        className="px-1 text-center"
                        value={textOf(person.id)}
                        aria-invalid={
                          problems.shares && shareNumber(textOf(person.id)) === null ? true : undefined
                        }
                        onChange={(e) => setTyped({ ...typed, [person.id]: e.target.value })}
                      />
                    )}
                  </div>
                ))}
                {people.length === 0 && <p className="text-soft">Add a person to the bill first.</p>}
              </div>
            </fieldset>
          </div>
          {/* The messages stay here with the buttons, so that a long list can't hide them. */}
          <div className="max-h-[calc(50dvh-20px)] shrink-0 overflow-y-auto border-t border-line px-4 pt-1.5 pb-4.5">
            {error("name")}
            {error("price", problems.price && `${problems.price}${dish ? " The dish keeps its earlier values." : ""}`)}
            {error("who")}
            {error("shares")}
            <div className="mt-3 flex gap-2 *:flex-1">
              <button type="button" className="btn" onClick={onCancel}>
                Cancel
              </button>
              <button className="btn btn-primary">Save dish</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
