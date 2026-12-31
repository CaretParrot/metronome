import DroneBarElement from "./components/drone-bar";
import MetronomeBarElement from "./components/metronome-page";

const metronome: MetronomeBarElement =
    document.createElement("metronome-bar");
document.body.appendChild(metronome);

const droneBar: DroneBarElement = document.createElement("drone-bar");
document.body.appendChild(droneBar);
