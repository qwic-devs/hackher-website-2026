import AvatarModel from './AvatarModel.jsx'

// The glowing, floating ID card. Text fills in as the person types.
export default function ProfileCard({ character, form, showAvatar }) {
  const name = `${form.first_name} ${form.last_name}`.trim()
  return (
    <aside className="id-wrap" aria-label="Your hacker profile">
      <div className="id-card">
        <p className="id-title">Profile</p>
        <div className="id-photo">
          <span className="id-ring" />
          {showAvatar && <AvatarModel character={character} still />}
        </div>
        <dl className="id-info">
          <dt>Name</dt><dd>{name || 'Player 01'}</dd>
          <dt>School</dt><dd>{form.school || '— — —'}</dd>
          <dt>Program</dt><dd>{form.program || '— — —'}</dd>
        </dl>
        <div className="id-barcode" aria-hidden="true" />
      </div>
    </aside>
  )
}