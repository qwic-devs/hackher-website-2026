import { Link } from 'react-router-dom'

const email = 'qwic_hackher@compsa.queensu.ca'

export default function CodeOfConduct() {
  return (
    <article className="section container narrow">
      <h1 className="page-title">Code of Conduct</h1>
      <p>
        <strong>TLDR:</strong> be kind, respect people’s boundaries, and stop if someone asks you to.
        Harassment isn’t tolerated at hackHer. If something feels wrong, tell us and we’ll help.
      </p>

      <h2>Who and where this covers</h2>
      <p>
        These rules apply to everyone at hackHer: hackers, organizers, volunteers, mentors, judges,
        speakers and sponsors.
      </p>
      <p>
        They apply at the venue, at our social events, and in every online space we use, including
        video calls, chats and direct messages about the event.
      </p>

      <h2>What we expect</h2>
      <ul>
        <li>Treat people with respect, whatever their background or experience level.</li>
        <li>Use the names and pronouns people give you.</li>
        <li>Ask before touching, photographing or recording someone, and before sharing a screenshot of them.</li>
        <li>Keep your project, team name and demo appropriate for a mixed audience.</li>
        <li>Look out for each other, and speak up if someone seems uncomfortable.</li>
      </ul>

      <h2>What isn’t okay</h2>
      <ul>
        <li>
          Insults, slurs, or jokes about someone’s gender, gender identity, sexual orientation, race,
          ethnicity, religion, disability, age, body, income or background
        </li>
        <li>Deliberately using the wrong name or pronouns for someone</li>
        <li>Unwanted touching, flirting or sexual attention</li>
        <li>Sexual or violent images or language, including in projects and demos</li>
        <li>Threats, intimidation, stalking or following someone</li>
        <li>Sharing someone’s private information without permission</li>
        <li>Group pile-ons, spam, or repeatedly disrupting talks, calls or chats</li>
        <li>Punishing someone for making a report</li>
      </ul>
      <p>If you’re asked to stop, stop right away, even if you didn’t mean any harm.</p>

      <h2>If something happens</h2>
      <p>
        <strong>In immediate danger, call 911.</strong> For an emergency on Queen’s campus, you can
        also call the Emergency Report Centre at <a href="tel:+16135336111">613-533-6111</a>, any time of day.
      </p>
      <p>To report a problem to us, whether it happened to you or you saw it:</p>
      <ul>
        <li><strong>In person:</strong> find any organizer.</li>
        <li>
          <strong>Safety contacts:</strong> Audree Jacob or Ella Millar. If your report is about one
          of them, go to the other.
        </li>
        <li>
          <strong>Email:</strong> <a href={`mailto:${email}`}>{email}</a>. Several organizers may read this inbox.
        </li>
      </ul>
      <p>You don’t need proof, and you don’t need to be sure it breaks a rule.</p>

      <h3>Other support</h3>
      <p>You can contact these services without telling us.</p>
      <ul>
        <li>
          <strong>Campus Security:</strong> <a href="tel:+16135336080">613-533-6080</a>, for
          non-emergencies on campus
        </li>
        <li>
          <strong>Sexual Assault Centre Kingston:</strong> <a href="tel:+16135446424">613-544-6424</a> or{' '}
          <a href="tel:+18775446424">1-877-544-6424</a>, a confidential 24-hour support line
        </li>
        <li>
          <strong>Telephone Aid Line Kingston:</strong> <a href="tel:+16135441771">613-544-1771</a>, a
          confidential crisis and distress line
        </li>
        <li>
          <strong>Sexual Violence Prevention and Response Services:</strong>{' '}
          <a href="mailto:SVPRServices@queensu.ca">SVPRServices@queensu.ca</a>, support and options for
          Queen’s students, weekday office hours
        </li>
      </ul>
      <p>Joining from outside Kingston? Call your local emergency number if you’re in danger.</p>

      <h2>What we’ll do</h2>
      <p>
        We’ll listen, check that you’re safe, and ask what you’d like to happen. We can stay with you,
        help you contact Campus Security or the police, or keep the other person away from you during
        the event.
      </p>
      <p>
        We’ll share your report only with the people who need it to respond. We may have to tell
        Queen’s or the police if someone is at risk or the rules require it, and we’ll tell you first
        whenever we can.
      </p>
      <p>Depending on what happened, organizers may:</p>
      <ul>
        <li>give a warning</li>
        <li>remove a project or message</li>
        <li>disqualify someone from judging and prizes</li>
        <li>remove someone from the event or our online spaces</li>
        <li>refuse future hackHer applications</li>
        <li>refer it to Queen’s or the police</li>
      </ul>
      <p>Anyone involved in a report won’t help decide its outcome.</p>
      <p>Questions? Email <a href={`mailto:${email}`}>{email}</a>.</p>

      <p><Link to="/">Back to hackHer</Link></p>
    </article>
  )
}