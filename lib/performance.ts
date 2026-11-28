"use client";

import { useEffect, useRef, useState } from "react";

export function debounce<TArgs extends unknown[]>(
  callback: (...args: TArgs) => void,
  delayMs: number
) {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const debounced = (...args: TArgs) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      callback(...args);
      timeoutId = undefined;
    }, delayMs);
  };

  debounced.cancel = () => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = undefined;
  };

  return debounced;
}

export function throttle<TArgs extends unknown[]>(
  callback: (...args: TArgs) => void,
  intervalMs: number
) {
  let lastRan = 0;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let latestArgs: TArgs | undefined;

  const throttled = (...args: TArgs) => {
    latestArgs = args;
    const now = Date.now();
    const remaining = intervalMs - (now - lastRan);

    if (remaining <= 0) {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = undefined;
      }
      lastRan = now;
      callback(...args);
      latestArgs = undefined;
      return;
    }

    if (!timeoutId) {
      timeoutId = setTimeout(() => {
        lastRan = Date.now();
        timeoutId = undefined;
        if (latestArgs) callback(...latestArgs);
        latestArgs = undefined;
      }, remaining);
    }
  };

  throttled.cancel = () => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = undefined;
    latestArgs = undefined;
  };

  return throttled;
}

export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebouncedValue(value), delayMs);
    return () => clearTimeout(timeoutId);
  }, [value, delayMs]);

  return debouncedValue;
}

export function useThrottledCallback<TArgs extends unknown[]>(
  callback: (...args: TArgs) => void,
  intervalMs: number
) {
  const callbackRef = useRef(callback);
  const throttledRef = useRef<ReturnType<typeof throttle<TArgs>> | null>(null);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  if (!throttledRef.current) {
    throttledRef.current = throttle((...args: TArgs) => {
      callbackRef.current(...args);
    }, intervalMs);
  }

  useEffect(() => () => throttledRef.current?.cancel(), []);

  return throttledRef.current;
}
