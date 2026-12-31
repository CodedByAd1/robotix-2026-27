import { ClipTransition } from '@/components/animation/ClipTransition'
import { Preloader } from '@/components/animation/Preloader'
import { ScrollProgress } from '@/components/animation/ScrollProgress'
import { AmbientShader } from '@/components/effects/AmbientShader'
import { CustomCursor } from '@/components/effects/CustomCursor'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { SmoothScroll } from '@/components/layout/SmoothScroll'
import { About } from '@/components/sections/About'
import { Gallery } from '@/components/sections/Gallery'
import { Hero } from '@/components/sections/Hero'
import { Projects } from '@/components/sections/Projects'
import { Team } from '@/components/sections/Team'

export default function LandingPage() {
  return (
    <div className="relative min-h-dvh bg-background text-foreground">
      <SmoothScroll />
      <Preloader />
      <ScrollProgress />
      <CustomCursor />
      <AmbientShader />
      <Navbar />

      <main id="main-content" className="relative z-10">
        <ClipTransition hero={<Hero />} next={<About />} />
        <Projects />
        <Gallery />
        <Team />
      </main>

      <Footer />
    </div>
  )
}
