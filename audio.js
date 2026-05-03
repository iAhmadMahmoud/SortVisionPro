/**
 * Audio Module - Web Audio API sound generation
 * Generates sine wave tones mapped to array values
 */

class AudioController {
    constructor() {
        this.audioContext = null;
        this.isEnabled = true;
        this.minFrequency = 200;  // Hz
        this.maxFrequency = 800;  // Hz
        this.noteDuration = 0.05; // seconds
        this.initialize();
    }

    /**
     * Initialize the Web Audio API context
     * Must be called after user interaction due to browser autoplay policies
     */
    initialize() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContext();
        } catch (error) {
            console.warn('Web Audio API not supported:', error);
            this.isEnabled = false;
        }
    }

    /**
     * Resume audio context if suspended (required for some browsers)
     */
    async resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
        }
    }

    /**
     * Map a value to a frequency
     * @param {number} value - The array value to map
     * @param {number} maxValue - The maximum value in the array
     * @returns {number} - Frequency in Hz
     */
    valueToFrequency(value, maxValue) {
        // Normalize value to 0-1 range
        const normalized = value / maxValue;
        // Map to frequency range (exponential scale sounds better)
        return this.minFrequency + (normalized * (this.maxFrequency - this.minFrequency));
    }

    /**
     * Play a beep sound for a given value
     * @param {number} value - The value to play
     * @param {number} maxValue - The maximum value in array
     * @param {number} duration - Optional duration override
     */
    async playNote(value, maxValue, duration = this.noteDuration) {
        if (!this.isEnabled || !this.audioContext) return;

        try {
            // Resume context if needed
            await this.resume();

            const frequency = this.valueToFrequency(value, maxValue);
            const currentTime = this.audioContext.currentTime;

            // Create oscillator
            const oscillator = this.audioContext.createOscillator();
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(frequency, currentTime);

            // Create gain node for volume control and envelope
            const gainNode = this.audioContext.createGain();
            gainNode.gain.setValueAtTime(0, currentTime);
            
            // Attack
            gainNode.gain.linearRampToValueAtTime(0.3, currentTime + 0.01);
            // Sustain
            gainNode.gain.linearRampToValueAtTime(0.2, currentTime + duration * 0.5);
            // Release
            gainNode.gain.linearRampToValueAtTime(0, currentTime + duration);

            // Connect nodes
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            // Start and stop
            oscillator.start(currentTime);
            oscillator.stop(currentTime + duration);

        } catch (error) {
            console.warn('Error playing note:', error);
        }
    }

    /**
     * Play two notes simultaneously for comparison
     * @param {number} value1 - First value
     * @param {number} value2 - Second value
     * @param {number} maxValue - Maximum value in array
     */
    async playComparison(value1, value2, maxValue) {
        if (!this.isEnabled || !this.audioContext) return;

        try {
            await this.resume();

            const freq1 = this.valueToFrequency(value1, maxValue);
            const freq2 = this.valueToFrequency(value2, maxValue);
            const currentTime = this.audioContext.currentTime;
            const duration = this.noteDuration;

            // Create two oscillators
            for (const frequency of [freq1, freq2]) {
                const oscillator = this.audioContext.createOscillator();
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(frequency, currentTime);

                const gainNode = this.audioContext.createGain();
                gainNode.gain.setValueAtTime(0, currentTime);
                gainNode.gain.linearRampToValueAtTime(0.15, currentTime + 0.01);
                gainNode.gain.linearRampToValueAtTime(0.1, currentTime + duration * 0.5);
                gainNode.gain.linearRampToValueAtTime(0, currentTime + duration);

                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);

                oscillator.start(currentTime);
                oscillator.stop(currentTime + duration);
            }

        } catch (error) {
            console.warn('Error playing comparison:', error);
        }
    }

    /**
     * Play a success sound when sorting is complete
     */
    async playSortComplete() {
        if (!this.isEnabled || !this.audioContext) return;

        try {
            await this.resume();

            const currentTime = this.audioContext.currentTime;
            const notes = [523.25, 659.25, 783.99, 1046.50]; // C, E, G, C (major chord)

            notes.forEach((frequency, index) => {
                const startTime = currentTime + (index * 0.15);
                
                const oscillator = this.audioContext.createOscillator();
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(frequency, startTime);

                const gainNode = this.audioContext.createGain();
                gainNode.gain.setValueAtTime(0, startTime);
                gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
                gainNode.gain.linearRampToValueAtTime(0, startTime + 0.5);

                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);

                oscillator.start(startTime);
                oscillator.stop(startTime + 0.5);
            });

        } catch (error) {
            console.warn('Error playing completion sound:', error);
        }
    }

    /**
     * Enable or disable audio
     * @param {boolean} enabled
     */
    setEnabled(enabled) {
        this.isEnabled = enabled;
    }

    /**
     * Cleanup audio context
     */
    dispose() {
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
    }
}

// Create singleton instance
const audioController = new AudioController();
