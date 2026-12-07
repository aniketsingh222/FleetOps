import { redisSubscriber } from "../config/redisSubscriber";
import { FLEET_CHANNELS } from "./fleetEvents";

type FleetEventHandlers = {
    onShipsUpdate: () => void;
    onAircraftUpdate: () => void;
};

export async function subscribeToFleetEvents(
    handlers: FleetEventHandlers
): Promise<void> {

    await redisSubscriber.subscribe(
        FLEET_CHANNELS.ships,
        () => {
            handlers.onShipsUpdate();
        }
    );

    await redisSubscriber.subscribe(
        FLEET_CHANNELS.aircraft,
        () => {
            handlers.onAircraftUpdate();
        }
    );

    console.log("Subscribed to fleet events");
}