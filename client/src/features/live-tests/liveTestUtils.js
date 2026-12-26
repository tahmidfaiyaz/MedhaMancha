// Shared helpers for the live model test pages: Bangladesh time, server-synced clock, labels.

import { useEffect, useRef, useState } from "react";
import { BOARD_OPTIONS } from "../../constants/academic";

// Show every time in Bangladesh time, whatever the device clock is set to.
export function dhakaTime(value) {
    return new Date(value).toLocaleString("en-GB", {
        timeZone: "Asia/Dhaka",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    }) + " BST";
}

// Tick every half second using the server's clock, so a wrong device clock
// cannot open a test early or hide the real time left.
export function useServerNow(serverTime) {
    const offset = useRef(0);
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        if (serverTime)
            offset.current = new Date(serverTime).getTime() - Date.now();
        const tick = () => setNow(Date.now() + offset.current);
        const timer = setInterval(tick, 500);
        return () => clearInterval(timer);
    }, [serverTime]);
    return now;
}

// 1:05:09 or 4:09.
export function countdown(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = String(total % 60).padStart(2, "0");
    return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

export const boardName = code => BOARD_OPTIONS.find(b => b.value === code)?.label || code;

export const PHASE_TEXT = {
    draft: "Draft",
    upcoming: "Upcoming",
    live: "Live now",
    closed: "Calculating results",
    results: "Results published",
    cancelled: "Cancelled"
};

export const PHASE_STYLE = {
    draft: "bg-slate-100 text-slate-700",
    upcoming: "bg-amber-100 text-amber-800",
    live: "bg-red-100 text-red-700",
    closed: "bg-slate-100 text-slate-700",
    results: "bg-green-100 text-green-800",
    cancelled: "bg-slate-100 text-slate-500"
};

export const minutes = seconds => Math.round(seconds / 60);

// "1st", "2nd", "3rd", "11th".
export function ordinal(n) {
    const tens = n % 100;
    if (tens >= 11 && tens <= 13)
        return n + "th";
    return n + ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
}
