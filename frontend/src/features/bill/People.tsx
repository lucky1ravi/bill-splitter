import { type FormEvent, useRef, useState } from "react";
import { addPerson, type Bill, MAX_PEOPLE, nameProblem, removePerson, renamePerson } from "./bill";
import { useRemovePause } from "./useRemovePause";

type Refusal = { at: "add" | "rename"; text: string };

type Props = {
  bill: Bill;
  onChange: (next: Bill) => void;
  /** False if another tab changed the bill. The change that was tried is then dropped. */
  isCurrent: () => boolean;
};

export function People({ bill, onChange, isCurrent }: Props) {
  const [name, setName] = useState("");
  const [renaming, setRenaming] = useState<{ id: number; value: string } | null>(null);
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [tries, setTries] = useState(0);
  const nameField = useRef<HTMLInputElement>(null);
  const mayRemove = useRemovePause();

  function change(next: Bill) {
    setRefusal(null);
    onChange(next);
  }

  function refuse(at: Refusal["at"], text: string) {
    setRefusal({ at, text });
    setTries((n) => n + 1);
  }

  function add(event: FormEvent) {
    event.preventDefault();
    nameField.current?.focus({ preventScroll: true });
    if (!isCurrent()) return;
    const value = name.trim();
    const problem =
      bill.people.length >= MAX_PEOPLE
        ? `A bill holds up to ${MAX_PEOPLE} people. Nobody was added.`
        : nameProblem(bill.people, value);
    if (problem) return refuse("add", problem);
    change(addPerson(bill, value));
    setName("");
  }

  function saveName(event: FormEvent, id: number, old: string, typed: string) {
    event.preventDefault();
    if (!isCurrent()) return;
    const value = typed.trim();
    const problem = nameProblem(bill.people, value, id);
    if (problem) return refuse("rename", `${problem} The name stays ${old}.`);
    change(renamePerson(bill, id, value));
    setRenaming(null);
  }

  function remove(id: number) {
    if (!mayRemove() || !isCurrent()) return;
    if (renaming?.id === id) setRenaming(null);
    change(removePerson(bill, id));
  }

  // The key makes a repeated message flash again.
  const error = (at: Refusal["at"]) =>
    refusal?.at === at && (
      <p key={tries} role="alert" className="error">
        {refusal.text}
      </p>
    );

  return (
    <section className="card">
      <h2 className="card-title">
        People{" "}
        <small className="text-sm font-normal whitespace-nowrap text-soft">
          {bill.people.length} of {MAX_PEOPLE}
        </small>
      </h2>
      {bill.people.length === 0 ? (
        <p className="my-1.5 text-soft">No people yet.</p>
      ) : (
        <ul>
          {bill.people.map((person) => (
            <li key={person.id} className="flex items-center gap-2 border-t border-line py-1.5">
              {renaming?.id === person.id ? (
                <form
                  className="min-w-0 flex-1"
                  noValidate
                  onSubmit={(e) => saveName(e, person.id, person.name, renaming.value)}
                >
                  <label htmlFor="rename" className="label">
                    New name for {person.name}
                  </label>
                  <div className="flex flex-wrap items-end gap-2">
                    <input
                      id="rename"
                      className="min-w-36 flex-1"
                      autoComplete="off"
                      value={renaming.value}
                      aria-invalid={refusal?.at === "rename" || undefined}
                      onChange={(e) => setRenaming({ id: person.id, value: e.target.value })}
                    />
                    <button className="btn btn-primary">Save name</button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        setRefusal(null);
                        setRenaming(null);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                  {error("rename")}
                </form>
              ) : (
                <>
                  <span className="min-w-0 flex-1">{person.name}</span>
                  <button
                    type="button"
                    className="btn btn-icon"
                    aria-label={`Rename ${person.name}`}
                    onClick={() => {
                      setRefusal(null);
                      setRenaming({ id: person.id, value: person.name });
                    }}
                  >
                    <Icon path="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-icon"
                    aria-label={`Remove ${person.name}`}
                    onClick={() => remove(person.id)}
                  >
                    <Icon path="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <form noValidate onSubmit={add}>
        <label htmlFor="name" className="label">
          Friend's name
        </label>
        <div className="flex flex-wrap items-end gap-2">
          <input
            id="name"
            ref={nameField}
            className="min-w-36 flex-1"
            autoComplete="off"
            value={name}
            aria-invalid={refusal?.at === "add" || undefined}
            onChange={(e) => setName(e.target.value)}
          />
          <button className={bill.people.length ? "btn" : "btn btn-primary"}>Add person</button>
        </div>
        {error("add")}
      </form>
    </section>
  );
}

export function Icon({ path }: { path: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
