import { useState, useRef, useEffect, useCallback } from "react";

// In-memory page memory per list key — survives navigation within the session,
// so going back to a list returns to the page you were on. Kept with the
// filters it was counted in: page 5 of the library is not page 5 of a search.
const mem = new Map();   // key -> { page, deps }

const sameDeps = (a, b) => a.length === b.length && a.every((d, i) => d === b[i]);
function recall(key, deps) {
  const m = mem.get(key);
  return m && sameDeps(m.deps, deps) ? m.page : 1;
}

// `key` identifies the list (e.g. "home", "artist:Foo"). `resetDeps` are the
// filter/sort values that, when changed, send you back to page 1.
export function useRememberedPage(key, resetDeps = []) {
  const [page, setPageRaw] = useState(() => recall(key, resetDeps));
  const deps = useRef(resetDeps);

  const setPage = useCallback((p) => {
    mem.set(key, { page: p, deps: deps.current });
    setPageRaw(p);
  }, [key]);

  // Another list, or other filters on this one: its remembered page, else 1.
  useEffect(() => {
    deps.current = resetDeps;
    const p = recall(key, resetDeps);
    mem.set(key, { page: p, deps: resetDeps });
    setPageRaw(p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ...resetDeps]);

  return [page, setPage];
}

// Sort/direction memory per list key, alongside the page: a remembered page
// only means something in the order it was counted in.
const sortMem = new Map();

export function useRememberedState(key, initial) {
  const [value, setRaw] = useState(() => (sortMem.has(key) ? sortMem.get(key) : initial));
  const set = useCallback((v) => {
    sortMem.set(key, v);
    setRaw(v);
  }, [key]);
  return [value, set];
}
