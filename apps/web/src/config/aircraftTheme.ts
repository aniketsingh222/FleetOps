import airplaneIcon from "../assets/aircraft/airplane.svg";

export const aircraftTheme = {
    icon: airplaneIcon,
    iconSize: 0.38,
    selectedIconSize: 0.55,
    iconWidth: 64,
    iconHeight: 64,

    colors: {
        airborne: "#38bdf8",
        grounded: "#fbbf24",
        selected: "#4ade80",
        halo: "#0b111b",
    },

    trajectory: {
        color: "#38bdf8",
        width: 2.5,
        opacity: 0.9,
    },

    haloWidth: 1,
    haloBlur: 0.2,
};