// to change anything besides the layout, work in this file

export const event = {
  dates: 'Feb 27–28, 2027',
  location: 'Kingston, ON',
  format: 'Hybrid (in-person and online)',
  tagline: "Queen's Women in Computing's annual hackathon",
}

export const socials = [
  { name: 'Instagram', href: 'https://www.instagram.com/queenswic/', icon: 'instagram' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/queens-qwic/posts/?feedView=all', icon: 'linkedin' },
  { name: 'TikTok', href: 'https://www.tiktok.com/@queenswic', icon: 'tiktok' },
]

// make this sound nice (maybe tell hackher's story)
export const welcome = [
  'hackHer is a 24-hour hackathon run by Queen’s Women in Computing (QWIC), a student club at Queen’s University that supports women and gender minorities in tech.',
  'Come build something with new friends, learn from workshops and mentors, and share what you made. If you’ve never been to a hackathon or written a line of code, you’re exactly who we had in mind.',
  'Join us in Kingston or online from wherever you are. We can’t wait to meet you!',
]

// The 6-photo collage beside the Welcome text. The first photo is the big one.
// Put images in /public/photos and set `src` (e.g. '/photos/opening.jpg').
// Without a src, a coloured placeholder tile shows the caption instead
export const welcomePhotos = [
  { src: '', alt: 'bchdb', caption: 'pic1' },
  { src: '', alt: 'bchjwcv', caption: 'pic2' },
  { src: '', alt: 'bcwjekcbk', caption: 'pic3' },
  { src: '', alt: 'bchdb', caption: 'pic4' },
  { src: '', alt: 'bchjwcv', caption: 'pic5' },
  { src: '', alt: 'bcwjekcbk', caption: 'pic6' },
]

// The three cards under the Welcome section.
export const features = [
  {
    title: 'Location',
    body: 'Join us at Queen’s University for food, workshops, games and more, or take part online from anywhere. Prizes await the winners.',
    accent: '#e3a6d6',
  },
  {
    title: 'Beginner Friendly',
    body: 'No coding experience required! This is a great opportunity to learn, collaborate, and network with students, professors, and industry professionals.',
    accent: '#a5b9e0',
  },
  {
    title: 'Guest Speakers',
    body: 'Past speakers have come from Microsoft, Unity, Tesla, and Datadog. 2027 speakers will be announced soon.',
    accent: '#b2a8e8',
  },
]

export const sponsors = {
  // TODO: replace with the sponsorship pitch.
  blurb: 'The sponsorship shpiel, what they do for us.',
  packageUrl: 'https://drive.google.com/file/d/1fHklBlIyuNkw0kTM_nZwHHmj-rGf79Nh/view?usp=sharing',
  // Put logos in /public/sponsors and set `logo`. Empty entries show as blank tiles.
  past: [
    { name: '', logo: '', href: '' },
    { name: '', logo: '', href: '' },
    { name: '', logo: '', href: '' },
    { name: '', logo: '', href: '' },
    { name: '', logo: '', href: '' },
    { name: '', logo: '', href: '' },
  ],
}

// REVIEW QUESTONS AND ANSWERS!!!!
export const faq = [
  {
    q: 'Who can attend HackHer?',
    a: 'HackHer is open to university and college students who identify as women or gender minorities, including non-binary and gender-diverse students.',
  },
  {
    q: 'Do I need coding experience?',
    a: 'Not at all. Many of our hackers are at their first hackathon. There are workshops, mentors and beginner-friendly challenges all weekend.',
  },
  {
    q: 'How much does it cost?',
    a: 'Nothing! hackHer is free, and meals are provided if you’re joining us in person.',
  },
  {
    q: 'Do I need a team?',
    a: "No. Teams are up to four people, and you can find teammates at the event, or hack solo if you'd prefer.",
  },
  {
    q: 'What should I bring?',
    a: "Your laptop, charger, and anything you need to be comfortable for the weekend. If you're joining us online, make sure you have a computer and a stable internet connection.",
  },
  {
    q: 'When will I hear back about my application?',
    a: "We review applications on a rolling basis and will email you with a decision by February 5th. An event guide with further details will be sent if you are selected.",
  },
]


// The "Website by" strip in the footer. Leave href as '' for no link.
export const contributors = [
  { name: 'Manreet Gill', role: 'Backend and product', href: 'https://www.linkedin.com/in/manreetkrgill/' },
  { name: 'Audree Jacob', role: 'Design and frontend', href: 'https://www.linkedin.com/in/audreejacob/' },
  { name: 'Navya Bajwa', role: 'Original website', href: 'https://www.linkedin.com/in/navyabajwa/' },
]