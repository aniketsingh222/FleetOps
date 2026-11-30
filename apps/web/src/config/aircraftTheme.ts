import airplaneIcon from "../assets/aircraft/airplane.svg";

export const aircraftTheme = {
  icon: airplaneIcon,
  iconSize: 0.38,
  selectedIconSize: 0.55,
  iconWidth: 64,
  iconHeight: 64,

  colors: {
    airborne: "#2563eb",
    grounded: "#f59e0b",
    selected: "#22c55e",
    halo: "#ffffff",
  },
  trajectory: {
    color: "#16a34a",
    width: 3,
    opacity: 0.85,
  },

  haloWidth: 2,
  haloBlur: 0.2,
};