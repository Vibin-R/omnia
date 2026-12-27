"use client";

import { useEffect, useState } from "react";
import { canVibrate, haptic, hapticsEnabled, setHaptics } from "@/lib/haptics";

export function HapticsSetting() {
  // Only the device knows both answers, so they are read after loading.
  const [state, setState] = useState<{ supported: boolean; on: boolean }>();
  useEffect(() => setState({ supported: canVibrate(), on: hapticsEnabled() }), []);

  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        className="check mt-0.5"
        checked={Boolean(state?.supported && state.on)}
        disabled={!state?.supported}
        onChange={(e) => {
          setHaptics(e.target.checked);
          setState({ supported: true, on: e.target.checked });
          haptic("success");
        }}
      />
      <span>
        <span className="block text-sm font-semibold">Vibration feedback</span>
        <span className="block text-xs text-muted">
          {state && !state.supported ? "This device or browser does not support it. It works on Android phones." : "A short buzz when you tap menus, save or delete."}
        </span>
      </span>
    </label>
  );
}
