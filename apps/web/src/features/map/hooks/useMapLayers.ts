import { useEffect, useState } from "react";
import type { RefObject } from "react";
import type { Map } from "maplibre-gl";

import { aircraftTheme } from "../../../config/aircraftTheme";
import { shipTheme } from "../../../config/shipTheme";
import shipIcon from "../../../assets/ship/ship.svg";

import { loadMapImage } from "../utils/loadMapImage";

import { addAircraftLayer } from "../layers/aircraftLayer";
import { addShipLayer } from "../layers/shipLayer";
import { addTrajectoryLayer } from "../layers/trajectoryLayer";
import {
    addShipTrajectoryLayer
} from "../layers/shipTrajectoryLayer";

export function useMapLayers(
    mapRef: RefObject<Map | null>,
    ready: boolean
) {
    const [aircraftReady, setAircraftReady] = useState(false);
    const [shipsReady, setShipsReady] = useState(false);

    useEffect(() => {
        const map = mapRef.current;

        if (!ready || !map) return;

        let cancelled = false;

        async function initializeAircraft() {
            try {
                const image = await loadMapImage(
                    aircraftTheme.icon,
                    aircraftTheme.iconWidth,
                    aircraftTheme.iconHeight
                );

                if (cancelled || !map) return;

                addTrajectoryLayer(map);
                addAircraftLayer(map, image);

                setAircraftReady(true);

            } catch (error) {
                console.error("Aircraft initialization failed", error);
            }
        }

        async function initializeShips() {
            try {
                const image = await loadMapImage(
                    shipIcon,
                    shipTheme.icon.width,
                    shipTheme.icon.height
                );

                if (cancelled || !map) return;
                addShipTrajectoryLayer(map);

                addShipLayer(map, image);

                setShipsReady(true);

            } catch (error) {
                console.error("Ship initialization failed", error);
            }
        }

        void initializeAircraft();
        void initializeShips();

        return () => {
            cancelled = true;
        };

    }, [mapRef, ready]);

    return { aircraftReady, shipsReady };
}