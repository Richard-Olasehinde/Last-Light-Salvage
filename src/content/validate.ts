import { operations, districts } from "./operations";
import { rigs, tools, devices, modules } from "./catalog";

export function validateContent(): string[] {
  const errors: string[] = [];
  const ids = [...rigs, ...tools, ...devices, ...modules].map((x) => x.id);
  if (new Set(ids).size !== ids.length) errors.push("Duplicate item ID");
  if (districts.length !== 5)
    errors.push("Campaign must contain five districts");
  for (const o of operations)
    if (!o.implemented)
      errors.push(`Unplayable operation listed: ${o.id}`);
  for (const d of districts)
    if (
      d.operations.some(
        (id) => !operations.some((o) => o.id === id && o.district === d.id),
      )
    )
      errors.push(`District references: ${d.id}`);
  for (const o of operations)
    if (!districts.some((d) => d.id === o.district) || o.baseScrap < 0)
      errors.push(`Operation: ${o.id}`);
  if (operations.length > 0 && operations[0].id !== "LB01")
    errors.push("Campaign must open with LB01");
  return errors;
}
