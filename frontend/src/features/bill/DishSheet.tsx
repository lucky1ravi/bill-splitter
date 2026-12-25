import { type FormEvent, useEffect, useRef, useState } from "react";
import { type Dish, type DishProblems, dishProblems, type Person } from "./bill";
import { hundredths } from "./sums";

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
    setProblems({ ...problems, who: undefined });
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!isCurrent()) return;
    const typedName = name.trim();
    const paise = hundredths(price.trim());
    const found = dishProblems(typedName, paise, who);
    if (paise === null || Object.keys(found).length > 0) {
      setProblems(found);
      setTries((n) => n + 1);
      return;
    }
    onSave({ name: typedName, price: paise, who });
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
        className="max-h-[calc(100dvh-40px)] w-full max-w-[460px] overflow-auto rounded-t-[14px] bg-white px-4 py-4.5 min-[600px]:rounded-[14px]"
        onKeyDown={(e) => e.key === "Escape" && onCancel()}
      >
        <h2 id="dish-title" className="mb-2 text-[19px] font-bold">
          {dish ? "Change dish" : "Add a dish"}
        </h2>
        <form noValidate onSubmit={save}>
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
          {error("name")}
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
          {error("price", problems.price && `${problems.price}${dish ? " The dish keeps its earlier values." : ""}`)}
          <fieldset className="mt-3 min-w-0">
            <legend className="mb-1.5 text-sm font-semibold">Who shared it</legend>
            <div className="flex flex-wrap gap-2">
              {people.map((person) => (
                <button
                  key={person.id}
                  type="button"
                  className="btn chip"
                  aria-pressed={who.includes(person.id)}
                  onClick={() => tick(person.id)}
                >
                  {person.name}
                </button>
              ))}
              {people.length === 0 && <p className="text-soft">Add a person to the bill first.</p>}
            </div>
            {error("who")}
          </fieldset>
          <div className="mt-4 flex gap-2 *:flex-1">
            <button type="button" className="btn" onClick={onCancel}>
              Cancel
            </button>
            <button className="btn btn-primary">Save dish</button>
          </div>
        </form>
      </div>
    </div>
  );
}
