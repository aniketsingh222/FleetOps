// import { useMap } from "./hooks/useMap";
// import { useAircraftLayer } from "./hooks/useAircraftLayer";
// import { useShipLayer } from "./hooks/useShipLayer";
// import { useTrajectoryLayer } from "./hooks/useTrajectoryLayer";

// import "./FleetMap.css";

// // Props interface here

// export default function FleetMap({
//     aircraft,
//     ships,
//     selectedAircraftId,
//     selectedShipId,
//     trajectory,
//     onAircraftSelect,
//     onShipSelect
// }: FleetMapProps) {

//     const { mapContainer, map, ready } = useMap();

//     useAircraftLayer(
//         map,
//         ready,
//         aircraft,
//         selectedAircraftId,
//         onAircraftSelect
//     );

//     useShipLayer(
//         map,
//         ready,
//         ships,
//         selectedShipId,
//         onShipSelect
//     );

//     useTrajectoryLayer(
//         map,
//         ready,
//         trajectory
//     );

//     return (
//         <div
//             ref={mapContainer}
//             className="map"
//         />
//     );


// }


export {};