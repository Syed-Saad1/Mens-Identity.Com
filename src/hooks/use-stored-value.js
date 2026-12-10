"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback) {
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener("storage", callback);
  };
}

function getServerSnapshot() {
  return undefined;
}

export function useStoredValue(key) {
  return useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem(key),
    getServerSnapshot,
  );
}
