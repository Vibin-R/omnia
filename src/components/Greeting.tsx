"use client";

import { useEffect, useState } from "react";

/** Uses the browser's clock, so it is right wherever the server happens to run. */
export function Greeting({ name }: { name: string }) {
  const [hello, setHello] = useState("Welcome");

  useEffect(() => {
    const h = new Date().getHours();
    setHello(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
  }, []);

  return (
    <p className="mr-auto min-w-0 truncate text-xl font-bold tracking-tight">
      {hello}, {name.split(" ")[0]}
    </p>
  );
}
