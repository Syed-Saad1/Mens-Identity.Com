"use client";

import { useEffect, useState } from "react";

export function useCountdown(initialSeconds = 60) {
  const [deadline, setDeadline] = useState(0);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!deadline) return;

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));

      setSeconds(remaining);

      if (remaining === 0) {
        clearInterval(interval);
      }
    }, 250);

    return () => clearInterval(interval);
  }, [deadline]);

  function start(duration = initialSeconds) {
    setSeconds(duration);
    setDeadline(Date.now() + duration * 1000);
  }

  const formattedTime = `${String(Math.floor(seconds / 60)).padStart(
    2,
    "0",
  )}:${String(seconds % 60).padStart(2, "0")}`;

  return {
    seconds,
    formattedTime,
    isRunning: seconds > 0,
    start,
  };
}
