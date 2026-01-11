
class AudioService {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  private playTone(freq: number, type: OscillatorType, duration: number, volume: number = 0.1) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playSwap() {
    this.playTone(400, 'sine', 0.1, 0.05);
    setTimeout(() => this.playTone(500, 'sine', 0.1, 0.03), 50);
  }

  playMatch() {
    this.playTone(600, 'triangle', 0.2);
    setTimeout(() => this.playTone(800, 'triangle', 0.2), 100);
  }

  playPowerUp() {
    this.playTone(200, 'sawtooth', 0.5, 0.05);
    this.playTone(400, 'sawtooth', 0.4, 0.05);
    this.playTone(600, 'sawtooth', 0.3, 0.05);
  }

  playCorrect() {
    this.playTone(523.25, 'sine', 0.2); // C5
    setTimeout(() => this.playTone(659.25, 'sine', 0.2), 100); // E5
    setTimeout(() => this.playTone(783.99, 'sine', 0.4), 200); // G5
  }

  playWrong() {
    this.playTone(220, 'square', 0.3); // A3
    setTimeout(() => this.playTone(196, 'square', 0.5), 150); // G3
  }

  playLevelUp() {
    this.playTone(440, 'sine', 0.5);
    setTimeout(() => this.playTone(880, 'sine', 0.8), 200);
  }
}

export const audioService = new AudioService();
