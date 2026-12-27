"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Spinner } from "@/components/ui/Spinner";

/** What the box searches on each page. Pages not listed have nothing to filter. */
function scope(pathname: string) {
  if (pathname === "/") return "Search dashboard";
  if (pathname === "/goals") return "Search goals";
  if (pathname === "/documents") return "Search files";
  if (pathname === "/records/work") return "Search companies";
  if (pathname.startsWith("/records/work/")) return "Search this company";
  if (pathname.startsWith("/records")) return "Search records";
  return null;
}

/** The one search box: filters the page you are on as you type, through `?q=` in the address. */
export function QuickSearch() {
  const pathname = usePathname();
  // A new box per page, so typed text and pending searches never carry over.
  return <Box key={pathname} pathname={pathname} />;
}

function Box({ pathname }: { pathname: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const [value, setValue] = useState(q);
  const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<number>(undefined);
  const label = scope(pathname);

  // Follow the address (a "Clear" link, the back button), but never overwrite someone typing.
  useEffect(() => {
    if (document.activeElement !== input.current) setValue(q);
  }, [q]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const search = (text: string) => {
    clearTimeout(timer.current);
    const next = new URLSearchParams(params);
    if (text.trim()) next.set("q", text.trim());
    else next.delete("q");
    // A page with nothing to filter sends the search to all records.
    const href = `${label ? pathname : "/records"}${next.size ? `?${next}` : ""}`;
    start(() => (label ? router.replace(href, { scroll: false }) : router.push(href)));
  };

  return (
    <form
      role="search"
      className="relative min-w-0 flex-1 md:w-64 md:flex-none"
      onSubmit={(e) => {
        e.preventDefault();
        search(value);
        input.current?.blur(); // closes the phone keyboard
      }}
    >
      <span className="absolute top-1/2 left-3 -translate-y-1/2 text-muted max-md:left-4">{pending ? <Spinner size={15} /> : <Search size={15} />}</span>
      <input
        ref={input}
        type="search"
        enterKeyHint="search"
        maxLength={80}
        value={value}
        placeholder={label ?? "Search records"}
        aria-label={label ?? "Search records"}
        className="input pl-9 max-md:h-12 max-md:rounded-full max-md:border-transparent max-md:pl-11 max-md:shadow-sm"
        onChange={(e) => {
          const text = e.target.value;
          setValue(text);
          clearTimeout(timer.current);
          if (label) timer.current = window.setTimeout(() => search(text), 300);
        }}
      />
    </form>
  );
}
