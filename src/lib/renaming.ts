"use client";

import { useSyncExternalStore } from "react";

/** Which file or folder has its name open for editing: one at a time, set from the menu or after "New folder". */
let current = "";
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export function setRenaming(id: string) {
  current = id;
  listeners.forEach((listener) => listener());
}

export const useRenaming = () =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => "",
  );
