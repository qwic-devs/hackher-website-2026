// To add a hairstyle, add one line. `mesh` is its position inside hairs_fem.glb (starting at 0).
// Tweak pos (left/right, up/down, forward/back) and scale until it sits on the head.
export const HAIR_STYLES = [
  { id: 'short_bob', label: 'Short Bob', mesh: 0, pos: [1.22, 1.4, 1.5], scale: 4.8 },
  { id: 'pony', label: 'Pony', mesh: 1, pos: [1.22, -5.7, -3.8], scale: 21 },
  { id: 'flowy', label: 'Flowy', mesh: 3, pos: [1.22, -0.5, 1], scale: 9 },
  { id: 'cute', label: 'Cute', mesh: 4, pos: [1.22, 1.4, 1.5], scale: 6 },
  { id: 'half_up', label: 'Half-Up', mesh: 7, pos: [1.22, 0.2, 0.7], scale: 10 },
  { id: 'blowout', label: 'Blowout', mesh: 8, pos: [1.26, -0.4, 0.7], scale: 9 },
]
