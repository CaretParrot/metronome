import DroneBarElement from "./components/drone-bar";
import MetronomePageElement from "./components/metronome-page";

const metronome: MetronomePageElement =
    document.createElement("metronome-page");
document.body.appendChild(metronome);

const droneBar: DroneBarElement = document.createElement("drone-bar");
document.body.appendChild(droneBar);
