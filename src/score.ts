export const pearlTimes = [15.26, 16.37] as const
export const yearTimes = [11.00, 11.55, 12.11, 12.66] as const

// Original 6/8 chamber miniature. Each voice is rendered from its own partials.
export class Score {
  readonly context = new AudioContext()
  private readonly master = this.context.createGain()
  private readonly start = this.context.currentTime + 0.025

  constructor(muted: boolean) {
    this.master.gain.value = muted ? 0 : 0.34
    this.master.connect(this.context.destination)
    const chords = [[50,57,60,64], [46,53,57,62], [53,60,64,67], [48,55,62,64],
      [50,57,60,65], [46,53,57,62], [43,50,57,62], [45,52,55,61],
      [50,57,60,65], [46,53,57,62], [53,60,64,69], [48,55,60,64],
      [46,53,57,62], [43,50,55,62], [45,52,57,61], [50,57,62,65]]
    chords.forEach((chord, bar) => {
      const time = 0.17 + bar * 1.11 + (bar >= 10 ? 1.11 : 0)
      if (bar === 7 || bar === 8) return
      this.note(time, chord[0], 1.8, 0.17, 'piano')
      this.note(time + 0.555, chord[2] + 12, 1.35, 0.085, 'piano')
      if (bar > 0 && bar < 14) {
        ;[0, 1, 2, 3, 2, 1].forEach((index, eighth) =>
          this.note(time + eighth * 0.185, chord[index] + 12, 0.8, eighth === 0 ? 0.105 : 0.06, 'guitar'))
        for (const pitch of chord.slice(1)) this.note(time, pitch, 1.8, 0.06, 'strings')
      }
    })
    this.note(8.23, 69, 2.1, 0.18, 'piano')
    yearTimes.forEach((time, index) => this.note(time, [69, 74, 76, 77][index], 1.45, 0.2, 'piano'))
    pearlTimes.forEach((time, index) => this.note(time, [81, 74][index], 1.1, 0.24, 'pearl'))
    ;[50,57,62,65].forEach((pitch) => this.note(pearlTimes[1], pitch, 2.1, 0.08, 'strings'))
    ;[72,69,65,64,62].forEach((pitch, index) => this.note(17.45 + index * 0.56, pitch, 2.8, 0.13, 'piano'))

    const buffer = this.context.createBuffer(1, Math.floor(this.context.sampleRate * 0.68), this.context.sampleRate)
    const noise = buffer.getChannelData(0)
    for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1
    const rustle = this.context.createBufferSource()
    rustle.buffer = buffer
    const filter = this.context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 730
    const envelope = this.context.createGain()
    envelope.gain.setValueAtTime(0, this.start)
    envelope.gain.linearRampToValueAtTime(0.15, this.start + 0.13)
    envelope.gain.exponentialRampToValueAtTime(0.001, this.start + 0.67)
    rustle.connect(filter).connect(envelope).connect(this.master)
    rustle.start(this.start)
  }

  private note(time: number, pitch: number, length: number, volume: number, voice: 'piano' | 'guitar' | 'strings' | 'pearl') {
    const partials = { piano: [1, 0.34, 0.13, 0.06], guitar: [1, 0.52, 0.25, 0.13, 0.05],
      strings: [1, 0.50, 0.28, 0.18, 0.11], pearl: [1, 0.23, 0.09] }[voice]
    const start = this.start + time
    partials.forEach((weight, index) => {
      const osc = this.context.createOscillator()
      const gain = this.context.createGain()
      osc.frequency.value = 440 * 2 ** ((pitch - 69) / 12) * (index + 1) * (voice === 'pearl' && index ? 1.17 : 1)
      osc.connect(gain).connect(this.master)
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(volume * weight, start + (voice === 'strings' ? 0.31 : 0.013))
      gain.gain.exponentialRampToValueAtTime(0.00008, start + length / (1 + index * 0.25))
      osc.start(start)
      osc.stop(start + length)
    })
  }

  elapsed() {
    const output = this.context.getOutputTimestamp?.().contextTime
    return Math.max(0, (output || this.context.currentTime) - this.start)
  }
  mute(muted: boolean) { this.master.gain.setTargetAtTime(muted ? 0 : 0.34, this.context.currentTime, 0.025) }
  close() { void this.context.close().catch(() => {}) }
}
