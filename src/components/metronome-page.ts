import { LitElement, html, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";

const PLAY_ARROW =
    "assets/icons/play_arrow_24dp_E3E3E3_FILL0_wght400_GRAD0_opsz24.svg";
const STOP = "assets/icons/stop_24dp_E3E3E3_FILL0_wght400_GRAD0_opsz24.svg";
const EMPTY_STAR =
    "assets/icons/star_24dp_E3E3E3_FILL0_wght400_GRAD0_opsz24.svg";
const FILLED_STAR =
    "assets/icons/star_24dp_E3E3E3_FILL1_wght400_GRAD0_opsz24.svg";

const NORMAL_BEAT = "assets/sounds/Normal.ogg";
const ACCENT_BEAT = "assets/sounds/Accent.ogg";

const DEFAULT_TEMPO = 60;
const DEFAULT_BEATS = 4;

@customElement("metronome-bar")
export default class MetronomeBarElement extends LitElement {
    @property({ type: Boolean })
    playing: boolean = false;

    @property({ type: Number })
    tempo: number = +(localStorage.getItem("tempo") || DEFAULT_TEMPO);

    @property()
    accentOn: boolean = false;

    @property({ type: Number })
    totalBeats: number = +(localStorage.getItem("beats") || DEFAULT_BEATS);

    @state()
    metronomeInterval: number | undefined = undefined;

    @state()
    normalBeat: HTMLAudioElement = new Audio(NORMAL_BEAT);

    @state()
    accentBeat: HTMLAudioElement = new Audio(ACCENT_BEAT);

    @state()
    currentBeat: number = 0;

    static styles = css`
        :host {
            display: flex;
            flex-flow: row wrap;
            gap: var(--base-unit);
        }

        div {
            background-color: var(--container);
            padding: var(--base-unit);
            display: flex;
            flex-flow: row wrap;
            gap: var(--base-unit);
            justify-content: center;
        }

        * {
            background-color: var(--background);
            border: none;
            border-radius: var(--base-unit);
            padding: var(--base-unit);

            font-family: "Inter", sans-serif;
            font-optical-sizing: auto;
            font-weight: 400;
            text-align: center;
        }

        button {
            display: flex;
            justify-content: center;
            align-items: center;
            cursor: pointer;
        }

        img {
            padding: 0;
        }
    `;

    /**
     * Toggles the metronome. Does not trigger if the tempo value is invalid.
     */
    public togglePlayPause(): void {
        this.playing = !this.playing;

        if (this.playing && this.tempo > 0) {
            this.playBeat();

            this.metronomeInterval = setInterval(() => {
                this.playBeat();
            }, 60000 / this.tempo);
        } else {
            this.playing = false;
            this.currentBeat = 0;
            clearInterval(this.metronomeInterval);
        }
    }

    /**
     * Toggles the accent, restarting the metronome.
     */
    public toggleAccent(): void {
        this.accentOn = !this.accentOn;
        this.restartMetronome();
    }

    /**
     * Restarts the metronome. If it was already playing, the metronome keeps playing. Otherwise,
     * it clicks once and stays off.
     */
    public restartMetronome(): void {
        this.togglePlayPause();
        this.togglePlayPause();
    }

    /**
     * Plays the correct beat and increments the beat counter.
     */
    private playBeat(): void {
        if (this.accentOn && this.currentBeat === 0) {
            this.accentBeat.pause();
            this.accentBeat.currentTime = 0;
            this.accentBeat.play();
        } else {
            this.normalBeat.pause();
            this.normalBeat.currentTime = 0;
            this.normalBeat.play();
        }

        this.currentBeat = (this.currentBeat + 1) % this.totalBeats;
    }

    protected render() {
        return html`
            <div>
                <button @click="${this.togglePlayPause}">
                    <img src="${this.playing ? STOP : PLAY_ARROW}" />
                </button>
                <input
                    type="number"
                    value="${this.tempo}"
                    min="1"
                    required
                    @input="${(event: { target: HTMLInputElement }) => {
                        this.tempo = +event.target.value;
                        localStorage.setItem("tempo", event.target.value);
                        this.restartMetronome();
                    }}"
                />
                <input
                    type="number"
                    value="${this.totalBeats}"
                    min="1"
                    required
                    @input="${(event: { target: HTMLInputElement }) => {
                        this.totalBeats = +event.target.value;
                        localStorage.setItem("beats", event.target.value);
                        this.restartMetronome();
                    }}"
                />
                <button @click="${this.toggleAccent}">
                    <img src="${this.accentOn ? EMPTY_STAR : FILLED_STAR}" />
                </button>
            </div>
            <div>
                ${Array.from({ length: this.totalBeats }, (_v, k) => k).map(
                    (value) =>
                        html`<div
                            style="background-color: ${value === (this.currentBeat + this.totalBeats - 1) % this.totalBeats && this.playing ? "var(--white)" : "var(--background)"}; color: ${value === (this.currentBeat + this.totalBeats - 1) % this.totalBeats && this.playing ? "var(--background)" : "var(--white)"};"
                        >
                            ${value + 1}
                        </div>`
                )}
            </div>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "metronome-bar": MetronomeBarElement;
    }
}
