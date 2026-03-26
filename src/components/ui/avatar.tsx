import { initialLetters } from "@/lib/utils";

export function Avatar({
  firstName,
  lastName,
}: {
  firstName?: string | null;
  lastName?: string | null;
}) {
  return (
    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">
      {initialLetters(firstName, lastName)}
    </div>
  );
}
