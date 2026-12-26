import { FilterOptions } from "@/config";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

export default function ProductFilter({ filters, handleFilter }) {
  return (
    <div className="store-enter divide-y rounded-2xl border bg-white px-5 shadow-sm">
      <h2 className="hidden items-center gap-2 py-5 font-medium md:flex"><SlidersHorizontal size={17} /> Filters</h2>
      {Object.entries(FilterOptions).map(([key, options]) => (
        <details key={key} open className="group py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold capitalize">
            {key} <ChevronDown size={16} className="motion-safe:transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-3">
            {options.map(({ id, label }) => (
              <label key={id} className="flex cursor-pointer items-center gap-3 rounded-lg py-2 text-sm text-stone-600 hover:text-[#721e38] has-[:checked]:font-semibold has-[:checked]:text-[#721e38]">
                <input className="size-4 accent-[#721e38]" type="checkbox" checked={filters[key].includes(id)}
                  onChange={() => handleFilter(key, id)} />
                {label}
              </label>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
