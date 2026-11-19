import Hero from '../components/Hero.jsx'
import { Welcome, Features, Sponsors, FAQ } from '../components/Sections.jsx'

export default function Home() {
  return (
    <>
      <Hero />
      <Welcome />
      <Features />
      <Sponsors />
      <FAQ />
    </>
  )
}
