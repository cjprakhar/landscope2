import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { localityImage } from '../../utils/localityImages';

/**
 * Accessible searchable dropdown for picking a locality.
 * options: [{ value (slug), label, sublabel, disabled }]
 */
export default function SearchableSelect({ id, label, options, value, onChange, placeholder = 'Select…', accent = '#1E7F5C' }) {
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

  const thumb = (slug) => localityImage(slug).src.replace('.webp', '-sm.webp');

  return (
    <div ref={rootRef} className="relative">
      {label && <label htmlFor={id} className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted"><span className="h-2 w-2 rounded-full" style={{ background: accent }} />{label}</label>}
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        className="flex min-h-[56px] w-full items-center gap-3 rounded-card border border-line bg-white px-3 py-2 text-left transition hover:border-sage focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
      >
        {selected ? (
          <img src={thumb(selected.value)} alt="" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} className="h-10 w-14 shrink-0 rounded-md bg-sage-light object-cover" />
        ) : (
          <span className="flex h-10 w-14 shrink-0 items-center justify-center rounded-md border border-dashed border-sage text-muted"><Search className="h-4 w-4" /></span>
        )}
        <span className={`flex-1 truncate ${selected ? 'font-semibold text-ink' : 'text-muted'}`}>{selected ? selected.label : placeholder}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-muted transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-40 mt-2 w-full animate-fade-in overflow-hidden rounded-card border border-line bg-white shadow-pop">
          <div className="flex items-center gap-2 border-b border-line px-3">
            <Search className="h-4 w-4 text-muted" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              placeholder="Search localities…"
              className="w-full py-3 text-sm outline-none"
              role="combobox"
              aria-expanded="true"
              aria-controls={`${id}-list`}
              aria-autocomplete="list"
            />
          </div>
          <ul id={`${id}-list`} role="listbox" className="max-h-72 overflow-y-auto py-1">
            {filtered.length === 0 && <li className="px-4 py-3 text-sm text-muted">No localities match “{query}”.</li>}
            {filtered.map((o, i) => (
              <li
                key={o.value}
                role="option"
                aria-selected={o.value === value}
                aria-disabled={o.disabled}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(o)}
                className={`flex cursor-pointer items-center gap-3 px-3 py-2 text-sm ${o.disabled ? 'cursor-not-allowed opacity-40' : i === active ? 'bg-forest-50' : ''}`}
              >
                <img src={thumb(o.value)} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} className="h-8 w-11 shrink-0 rounded bg-sage-light object-cover" />
                <span className="flex-1">
                  <span className="font-medium text-ink">{o.label}</span>
                  {o.sublabel && <span className="ml-2 text-xs text-muted">{o.sublabel}</span>}
                  {o.disabled && <span className="ml-2 text-xs text-muted">(selected on other side)</span>}
                </span>
                {o.value === value && <Check className="h-4 w-4 text-forest" />}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
