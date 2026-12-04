import type { MusicPreset } from '../types/invitation';

const MELODIES: Record<Exclude<MusicPreset, 'none'>, number[]> = {
  'shehnai-royal': [261.63, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66],
  'piano-serenade': [261.63, 329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66],
  'sitar-dawn': [293.66, 329.63, 369.99, 440.0, 523.25, 440.0, 369.99, 329.63],
  'acoustic-waltz': [220.0, 261.63, 329.63, 392.0, 329.63, 293.66, 261.63, 220.0],
};

class GentleInviteAudio {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private step = 0;
  private isPlaying = false;

  start(preset: MusicPreset): boolean {
    this.stop();
    if (preset === 'none') return false;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.isPlaying = true;
      this.step = 0;

      const notes = MELODIES[preset];
      const playNote = () => {
        if (!this.ctx || !this.isPlaying) return;
        const now = this.ctx.currentTime;
        const freq = notes[this.step % notes.length];
        this.step += 1;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = preset === 'shehnai-royal' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.035, now + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 1.5);
      };

      playNote();
      this.timer = window.setInterval(playNote, 1150);
      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  stop(): void {
    this.isPlaying = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const inviteAudio = new GentleInviteAudio();
