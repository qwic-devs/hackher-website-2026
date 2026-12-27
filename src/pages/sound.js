// Menu music from a file, plus the tick and clunk made with the Web Audio API.
const music = new Audio('/menu/music.mp3')
music.loop = true
music.volume = 0.4 // music volume, 0 to 1

let ctx
let on = false

// Turns sound on or off. Browsers only allow audio after a click or key press.
export function setSound(value) {
  on = value
  if (!on) {
    music.pause()
    return
  }
  ctx ??= new AudioContext()
  ctx.resume()
  music.play().catch(() => console.warn('Could not play /menu/music.mp3'))
}

function blip(frequency, length, level) {
  if (!ctx) return
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'square'
  osc.frequency.value = frequency
  gain.gain.setValueAtTime(level, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + length)
  osc.connect(gain).connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + length)
}

export const hoverSound = () => on && blip(1400, 0.04, 0.04)
export const clickSound = () => on && blip(220, 0.15, 0.12)