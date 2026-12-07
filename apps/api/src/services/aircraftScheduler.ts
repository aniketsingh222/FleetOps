
import { refreshAircraft } from "./opensky";

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;
const MAX_RETRY_DELAY_MS = 30 * 60 * 1000;

let refreshTimer: ReturnType<typeof setTimeout> | null = null;

let running = false;
let consecutiveFailures = 0;

let activeRefresh: Promise<void> | null = null;

function getRetryDelay(): number {
    const delay = Math.min(
        REFRESH_INTERVAL_MS *
            Math.pow(2, Math.max(0, consecutiveFailures - 1)),
        MAX_RETRY_DELAY_MS
    );

    return delay;
}

function scheduleNextRefresh(delay: number): void {
    if (!running) {
        return;
    }

    refreshTimer = setTimeout(() => {
        refreshTimer = null;
        runRefresh();
    }, delay);
}

async function refreshCycle(): Promise<void> {
    let nextDelay = REFRESH_INTERVAL_MS;

    try {
        const aircraft = await refreshAircraft();

        consecutiveFailures = 0;

        console.log(
            `Aircraft scheduler refreshed ${aircraft.length} aircraft`
        );
    } catch (error) {
        consecutiveFailures++;

        nextDelay = getRetryDelay();

        console.error(
            "Aircraft scheduler refresh failed:",
            error
        );
    } finally {
        if (running) {
            console.log(
                `Next aircraft refresh in ${nextDelay / 1000}s`
            );

            scheduleNextRefresh(nextDelay);
        }
    }
}

function runRefresh(): void {
    if (!running || activeRefresh !== null) {
        return;
    }

    activeRefresh = refreshCycle().finally(() => {
        activeRefresh = null;
    });
}

export function startAircraftScheduler(): void {
    if (running) {
        return;
    }

    running = true;
    consecutiveFailures = 0;

    console.log("Aircraft ingestion scheduler started");

    runRefresh();
}

export async function stopAircraftScheduler(): Promise<void> {
    running = false;

    if (refreshTimer !== null) {
        clearTimeout(refreshTimer);
        refreshTimer = null;
    }

    if (activeRefresh !== null) {
        await activeRefresh;
    }

    console.log("Aircraft ingestion scheduler stopped");
}
