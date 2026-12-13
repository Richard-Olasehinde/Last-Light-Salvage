import { operations, districts } from "./operations";
import { rigs, tools, devices, modules } from "./catalog";

export function validateContent(): string[] {
  const errors: string[] = [];
  const ids = [...rigs, ...tools, ...devices, ...modules].map((x) => x.id);
  if (new Set(ids).size !== ids.length) errors.push("Duplicate item ID");
  if (operations.length !== 25)
    errors.push("Campaign must contain 25 operations");
  if (districts.length !== 5)
    errors.push("Campaign must contain five districts");
  for (const d of districts)
    if (
      d.operations.length !== 5 ||
      d.operations.some(
        (id) => !operations.some((o) => o.id === id && o.district === d.id),
      )
    )
      errors.push(`District references: ${d.id}`);
  for (const o of operations)
    if (!districts.some((d) => d.id === o.district) || o.baseScrap < 0)
      errors.push(`Operation: ${o.id}`);
  return errors;
}
