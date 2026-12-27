import { createRoot } from 'react-dom/client'
import { lazy, Suspense, useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useParams, useLocation } from 'react-router-dom'
import { liveTrack } from './tracks'
import { two } from './types'
import { VisualizerRegistry } from './xray'
import { Home, Tracks, Roadmap, Progress, Missing, XRayLab, Footer } from './Pages'
import { Navigation } from './navigation'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/manrope/index.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './styles.css'
import './xray/models.css'

const Studio = lazy(() => import('./Studio'))
function TrackView({ dark }: { dark: boolean }) {
  const { slug, day } = useParams()
  const track = liveTrack(slug)
  if (!track) return <Missing />
  if (!day) return <Roadmap track={track} />
  const lesson = track.lessons!.find(
    (d) => day === 'day-' + String(d.day).padStart(2, '0') || day === 'day-' + d.day,
  )
  if (!lesson) return <Missing />
  return (
    <Suspense fallback={<div className="loading">Opening studio…</div>}>
      <Studio key={slug + day} track={track} lesson={lesson} dark={dark} />
    </Suspense>
  )
}
function App() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  const { pathname, hash } = useLocation()
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try {
      localStorage.setItem('techgrep:theme', dark ? 'dark' : 'light')
    } catch {}
  }, [dark])
  useEffect(() => {
    const anchor = hash && document.getElementById(hash.slice(1))
    if (anchor) {
      anchor.focus({ preventScroll: true })
      anchor.scrollIntoView({ block: 'center' })
    } else window.scrollTo(0, 0)
    const [, area, slug, day] = pathname.split('/')
    const track = area === 'tracks' && liveTrack(slug)
    const lesson = track && track.lessons.find((l) => day === 'day-' + two(l.day) || day === 'day-' + l.day)
    const titles: Record<string, string> = {
      '/': 'Learn by building',
      '/progress': 'Your progress',
      '/tracks': 'Learning tracks',
      '/x-ray': 'X-Ray Lab',
    }
    const model = area === 'x-ray' && Object.hasOwn(VisualizerRegistry, slug) && VisualizerRegistry[slug]
    document.title = lesson
      ? 'Day ' + two(lesson.day) + ' · ' + lesson.title + ' · Techgrep'
      : ((model && model.name) || (track && track.name) || titles[pathname] || 'Page unavailable') +
        ' · Techgrep'
  }, [pathname, hash])
  return (
    <>
      <Navigation dark={dark} toggle={() => setDark((d) => !d)} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tracks" element={<Tracks />} />
        <Route path="/tracks/:slug/:day?" element={<TrackView dark={dark} />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/x-ray/:id?" element={<XRayLab />} />
        <Route path="*" element={<Missing />} />
      </Routes>
      {!pathname.includes('/day-') && <Footer />}
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
