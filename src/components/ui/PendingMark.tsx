"use client";

import { useLinkStatus } from "next/link";

/** Put inside a <Link>; the link can then style itself with has-data-pending: while it loads. */
export function PendingMark() {
  return useLinkStatus().pending ? <span data-pending hidden /> : null;
}
