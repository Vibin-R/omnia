"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Uses the browser's clock, so it is right wherever the server happens to run. */
function useHello() {
  const [hello, setHello] = useState("Welcome");
  useEffect(() => {
    const h = new Date().getHours();
    setHello(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
  }, []);
  return hello;
}

/** The top of every page. `children` are the search box and the add button. */
export function AppHeader({ name, children }: { name: string; children: React.ReactNode }) {
  const path = usePathname();
  const hello = useHello();
  const first = name.split(" ")[0];

  return (
    // The profile screen on a phone starts with the person, not with a header.
    <header className={`mb-3 flex flex-wrap items-center gap-2 ${path === "/profile" ? "max-md:hidden" : ""}`}>
      {/* The large headline belongs to the home screen. */}
      {path === "/" && (
        <p className="my-2 w-full text-[28px] leading-tight tracking-tight md:hidden">
          <span className="font-extrabold">{hello},</span> <span className="text-muted">{first}.</span>
        </p>
      )}
      <p className="mr-auto min-w-0 truncate text-xl font-bold tracking-tight max-md:hidden">
        {hello}, {first}
      </p>
      {children}
    </header>
  );
}
