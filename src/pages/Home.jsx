import { About, Sponsors, FAQ } from '../components/Sections.jsx'

// One long page. The links in the nav scroll to each section.
export default function Home() {
  return (
    <>
      <About />
      <Sponsors />
      <FAQ />
    </>
  )
}