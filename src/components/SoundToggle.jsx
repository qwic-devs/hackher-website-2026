import { useState } from 'react'
import { setSound } from '../pages/sound.js'
import './sound-toggle.css'

// Lives in App, so the music keeps playing as people move between pages.
export default function SoundToggle() {
  const [on, setOn] = useState(false)
  return (
    <button className="sound-toggle" aria-pressed={on} onClick={() => { setSound(!on); setOn(!on) }}>
      Sound: {on ? 'on' : 'off'}
    </button>
  )
}
