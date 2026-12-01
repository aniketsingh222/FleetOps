import { useEffect, useState } from "react";
import type { Ship } from "../types/ship";
import { fetchShips } from "../services/shipApi";

const POLL_INTERVAL_MS = 5_000;

export function useShips() {

    const [ships, setShips] = useState<Ship[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [lastUpdated, setLastUpdated] =
        useState<number | null>(null);

    useEffect(() => {

        const controller = new AbortController();

        let requestInProgress = false;

        async function loadShips() {

            if (requestInProgress) {
                return;
            }

            requestInProgress = true;

            try {
                const data = await fetchShips(
                    controller.signal
                );

                if (controller.signal.aborted) {
                    return;
                }

                setShips(data);
                setLastUpdated(Date.now());
                setError(null);

            } catch (err) {

                if (controller.signal.aborted) {
                    return;
                }

                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load ships"
                );

            } finally {

                requestInProgress = false;

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        void loadShips();

        const interval = setInterval(
            loadShips,
            POLL_INTERVAL_MS
        );

        return () => {
            clearInterval(interval);
            controller.abort();
        };

    }, []);

    return {
        ships,
        loading,
        error,
        lastUpdated
    };
}