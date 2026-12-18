"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import "flag-icons/css/flag-icons.min.css";

export type CountryOption = { code: string; name: string; prefix: string };

function searchable(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

function Flag({ code }: { code: string }) {
  const territory = code === "AC" || code === "TA" ? "sh-" : "";
  return <span aria-hidden="true" className={`fi fi-${territory}${code.toLowerCase()}`} />;
}

export default function CountryPicker({ countries, selected, onSelect }: {
  countries: CountryOption[];
  selected?: CountryOption;
  onSelect: (country: CountryOption | undefined) => void;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const term = searchable(query.trim());
  const matches = countries.filter(c => searchable(c.name).includes(term) || c.prefix.includes(term));

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function choose(country: CountryOption) {
    onSelect(country);
    close();
  }

  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (matches[active]) choose(matches[active]);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = Math.max(0, Math.min(matches.length - 1, active + (event.key === "ArrowDown" ? 1 : -1)));
      setActive(next);
      document.getElementById(`${id}-${matches[next]?.code}`)?.scrollIntoView({ block: "nearest" });
    }
  }

  return (
    <div className="country-picker" ref={root} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <select className="country-autofill" name="country" tabIndex={-1} aria-hidden="true"
        autoComplete="country" value={selected?.code ?? ""} required
        onChange={event => onSelect(countries.find(c => c.code === event.target.value))}>
        <option value="">Selecciona país</option>
        {countries.map(c => <option key={c.code} value={c.code}>{c.name} ({c.prefix})</option>)}
      </select>
      <button type="button" ref={trigger} id="newsletter-country" className="campo-formulario country-trigger"
        aria-label={selected ? `Cambiar país: ${selected.name} (${selected.prefix})` : "Selecciona país"}
        aria-expanded={open} aria-controls={open ? id : undefined}
        onClick={() => { setQuery(""); setActive(0); setOpen(!open); }}>
        {selected ? <Flag code={selected.code} /> : "Selecciona país"} <span aria-hidden="true">▾</span>
      </button>
      {open && <div className="country-panel">
        <input autoFocus type="search" className="campo-formulario" role="combobox" aria-expanded="true"
          aria-controls={id} aria-autocomplete="list" aria-activedescendant={matches[active] ? `${id}-${matches[active].code}` : undefined}
          aria-label="Buscar país o prefijo" placeholder="Buscar país o prefijo" value={query} autoComplete="off"
          onKeyDown={navigate} onChange={event => { setQuery(event.target.value); setActive(0); }} />
        <ul id={id} role="listbox" aria-label="Países" className="country-list">
          {matches.map((country, index) => (
            <li key={country.code} id={`${id}-${country.code}`} role="option"
              aria-selected={selected?.code === country.code} data-active={index === active}
              onMouseDown={event => event.preventDefault()} onClick={() => choose(country)}>
              <Flag code={country.code} /> {country.name} <span>({country.prefix})</span>
            </li>
          ))}
        </ul>
        {!matches.length && <p role="status">No se han encontrado países.</p>}
      </div>}
    </div>
  );
}
