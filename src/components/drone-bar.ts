import { LitElement, html, css, type HTMLTemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

const CANCEL = "assets/icons/cancel_24dp_E3E3E3_FILL0_wght400_GRAD0_opsz24.svg";
const A4 = 440;
const BASE_DRONE_VOLUME = 0.4;

@customElement("drone-bar")
export default class DroneBarElement extends LitElement {
    @property({ type: String })
    drones: Map<string, number> = new Map([
        ["C", A4 * 2 ** (-9 / 12)],
        ["Db", A4 * 2 ** (-8 / 12)],
        ["D", A4 * 2 ** (-7 / 12)],
        ["Eb", A4 * 2 ** (-6 / 12)],
        ["E", A4 * 2 ** (-5 / 12)],
        ["F", A4 * 2 ** (-4 / 12)],
        ["Gb", A4 * 2 ** (-3 / 12)],
        ["G", A4 * 2 ** (-2 / 12)],
        ["Ab", A4 * 2 ** (-1 / 12)],
        ["A", A4],
        ["Bb", A4 * 2 ** (1 / 12)],
        ["B", A4 * 2 ** (2 / 12)],
    ]);

    @property({ type: String })
    oscillatorsPlaying: OscillatorNode[] = [];

    @state()
    oscillatorButtons: HTMLButtonElement[] = [];

    @state()
    audioCTX: AudioContext | undefined = undefined;

    @state()
    gain: GainNode | undefined = undefined;

    static styles = css`
        :host {
            display: flex;
            flex-flow: row wrap;
            gap: var(--base-unit);
            background-color: var(--element);
            padding: var(--base-unit);
        }

        button {
            background-color: var(--background);
            border: none;
            border-radius: var(--base-unit);
            padding: var(--base-unit);
            cursor: pointer;
        }

        * {
            font-family: "Inter", sans-serif;
            font-optical-sizing: auto;
            font-weight: 400;
            text-align: center;
        }
    `;

    /**
     * Plays the correct drone based on the key at 5 octaves.
     * Starts the AudioContext here rather than on render to avoid a blocked request.
     */
    public playDrone(key: string): void {
        if (this.audioCTX === undefined) {
            this.audioCTX = new AudioContext();
        }

        if (this.gain === undefined) {
            this.gain = this.audioCTX.createGain();
        }

        for (let i = -2; i <= 2; i++) {
            const newDrone = this.audioCTX.createOscillator();

            newDrone.type = "sine";
            newDrone.frequency.value = (this.drones.get(key) || A4) * 2 ** i;

            newDrone.connect(this.gain);
            newDrone.start();

            this.oscillatorsPlaying.push(newDrone);
            this.gain.gain.value =
                BASE_DRONE_VOLUME / this.oscillatorsPlaying.length;
        }
    }

    /**
     * Stops all drones by stopping all playing oscillators and resetting the background color of 
     * all oscillator buttons.
     */
    public stopAllDrones(): void {
        while (this.oscillatorsPlaying.length !== 0) {
            this.oscillatorsPlaying[this.oscillatorsPlaying.length - 1].stop();
            this.oscillatorsPlaying.pop();
        }

        while (this.oscillatorButtons.length !== 0) {
            this.oscillatorButtons[
                this.oscillatorButtons.length - 1
            ].style.backgroundColor = "var(--background)";
            this.oscillatorButtons[
                this.oscillatorButtons.length - 1
            ].style.color = "var(--white)";
            this.oscillatorButtons.pop();
        }
    }

    protected render() {
        this.audioCTX = new AudioContext();
        this.gain = this.audioCTX.createGain();
        this.gain.gain.value = 1;
        this.gain.connect(this.audioCTX.destination);

        let result: HTMLTemplateResult[] = [];

        result.push(
            html`<button @click="${this.stopAllDrones}">
                <img src=${CANCEL} />
            </button>`
        );

        this.drones.forEach((_frequency, note) => {
            result.push(
                html`<button
                    @click="${(event: { target: HTMLButtonElement }) => {
                        event.target.style.backgroundColor = "var(--white)";
                        event.target.style.color = "var(--background)";
                        this.oscillatorButtons.push(event.target);
                        this.playDrone(note);
                    }}"
                >
                    ${note}
                </button>`
            );
        });

        return result;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "drone-bar": DroneBarElement;
    }
}
