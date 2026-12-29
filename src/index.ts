import DroneBarElement from "./components/drone-bar.ts";
import MetronomePageElement from "./components/metronome-page.ts";

const metronome: MetronomePageElement =
    document.createElement("metronome-page");
document.body.appendChild(metronome);

const droneBar: DroneBarElement = document.createElement("drone-bar");
document.body.appendChild(droneBar);
