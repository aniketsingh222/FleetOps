import { useEffect, useState } from "react";
import type { Aircraft } from "../types/aircraft";
import { fetchAircraft } from "../services/aircraftApi";


export function useAircraft(refreshInterval = 60_000) {
    const [aircraft, setAircraft] = useState<Aircraft[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);



    useEffect(() => {
        let cancelled = false;
        let requestInProgress = false;

        const controller = new AbortController();

        async function loadAircraft() {
            if (cancelled || requestInProgress) return;

            requestInProgress = true;

            try {
                const data = await fetchAircraft(controller.signal);

                if (cancelled) return;

                setAircraft(data.aircraft);
                setLastUpdated(new Date());
                setError(null);

            } catch (error) {
                if (cancelled) return;

                setError(
                    error instanceof Error
                        ? error.message
                        : "Failed to load aircraft"
                );

            } finally {
                requestInProgress = false;

                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void loadAircraft();

        const refreshTimer = setInterval(() => {
            void loadAircraft();
        }, refreshInterval);

        return () => {
            cancelled = true;
            controller.abort();
            clearInterval(refreshTimer);
        };
    }, [refreshInterval]);


    return {
        aircraft,
        loading,
        error,
        lastUpdated,
    };
}