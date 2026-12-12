import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin, Search } from 'lucide-react';

/**
 * Accessible searchable dropdown (combobox) for picking a locality.
 * options: [{ value, label, sublabel, disabled }]
 */
export default function SearchableSelect({ id, label, options, value, onChange, placeholder = 'Select…', accent = '#2d5fa8' }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);
  const inputRef = useRef(null);

  const selected = options.find((o) => o.value === value);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query]);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => rootRef.current && !rootRef.current.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  const openMenu = () => {
    setOpen(true);
    setQuery('');
    setActive(0);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const choose = (opt) => {
    if (!opt || opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(filtered.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(filtered[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      {label && <label htmlFor={id} className="label">{label}</label>}
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        className="input flex items-center gap-2 text-left"
        style={{ borderLeft: `4px solid ${accent}` }}
      >
        <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
        <span className={`flex-1 truncate ${selected ? 'font-medium text-slate-900' : 'text-slate-400'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-40 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lift">
          <div className="flex items-center gap-2 border-b border-slate-100 px-3">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              placeholder="Search localities…"
              className="w-full py-2.5 text-sm outline-none"
              role="combobox"
              aria-expanded="true"
              aria-controls={`${id}-list`}
              aria-autocomplete="list"
            />
          </div>
          <ul id={`${id}-list`} role="listbox" className="max-h-64 overflow-y-auto py-1">
            {filtered.length === 0 && <li className="px-4 py-3 text-sm text-slate-500">No localities match “{query}”.</li>}
            {filtered.map((o, i) => (
              <li
                key={o.value}
                role="option"
                aria-selected={o.value === value}
                aria-disabled={o.disabled}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(o)}
                className={`flex cursor-pointer items-center gap-2 px-4 py-2.5 text-sm ${
                  o.disabled ? 'cursor-not-allowed opacity-40' : i === active ? 'bg-slate-50' : ''
                }`}
              >
                <span className="flex-1">
                  <span className="font-medium text-slate-800">{o.label}</span>
                  {o.sublabel && <span className="ml-2 text-xs text-slate-400">{o.sublabel}</span>}
                </span>
                {o.value === value && <Check className="h-4 w-4 text-teal-600" />}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
