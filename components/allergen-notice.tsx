import { TriangleAlert } from "lucide-react";

/** `null` means no allergen data was supplied — never presented as allergen-free. */
export function AllergenNotice({ allergens }: { allergens: string[] | null }) {
  return (
    <section
      aria-labelledby="allergen-heading"
      className="flex flex-col gap-3 rounded-lg border-2 border-terracotta/50 bg-terracotta/10 p-4"
    >
      <h2 id="allergen-heading" className="flex items-center gap-2 font-semibold text-foreground">
        <TriangleAlert className="size-5 text-terracotta" aria-hidden />
        Allergens
      </h2>
      {allergens === null ? (
        <p className="text-sm leading-relaxed text-foreground">
          Allergen information hasn&apos;t been provided for this dish. Please ask our staff before ordering if you
          have any allergies.
        </p>
      ) : allergens.length === 0 ? (
        <p className="text-sm leading-relaxed text-foreground">The restaurant has not declared any allergens for this dish.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {allergens.map((a) => (
            <li key={a} className="rounded-full bg-soft-white px-3 py-1 text-sm font-medium text-foreground ring-1 ring-terracotta/40">
              {a}
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs leading-relaxed text-muted-foreground">
        Our kitchen handles common allergens and cross-contact is possible. Always tell your server about allergies.
      </p>
    </section>
  );
}
