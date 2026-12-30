import { createRoot } from 'react-dom/client'
import { lazy, Suspense, useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useParams, useLocation } from 'react-router-dom'
import { liveTrack } from './tracks'
import { two } from './types'
import { VisualizerRegistry } from './xray'
import { Home, Tracks, Roadmap, Progress, Missing, XRayLab, Footer } from './Pages'
import { Navigation } from './navigation'
import { findChapter } from './handbook/content'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/manrope/index.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './styles.css'
import './xray/models.css'

const LessonPage = lazy(() => import('./LessonPage'))
const HandbookHome = lazy(() =>
  import('./HandbookPage').then((m) => ({ default: m.HandbookHome })),
)
const HandbookChapterView = lazy(() =>
  import('./HandbookPage').then((m) => ({ default: m.HandbookChapterView })),
)
const PlaygroundPage = lazy(() =>
  import('./PlaygroundPage').then((m) => ({ default: m.PlaygroundPage })),
)
function TrackView() {
  const { slug, day } = useParams()
  const track = liveTrack(slug)
  if (!track) return <Missing />
  if (!day) return <Roadmap track={track} />
  const lesson = track.lessons!.find(
    (d) => day === 'day-' + String(d.day).padStart(2, '0') || day === 'day-' + d.day,
  )
  if (!lesson) return <Missing />
  return (
    <Suspense fallback={<div className="loading">Opening lesson…</div>}>
      <LessonPage key={slug + day} track={track} lesson={lesson} />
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
      '/handbook': 'Ultimate Web Development Handbook',
      '/playground': 'Live Code Playground',
      '/progress': 'Your progress',
      '/tracks': 'Learning tracks',
      '/x-ray': 'X-Ray Lab',
    }
    const chapter = area === 'handbook' && slug ? findChapter(slug) : undefined
    const model = area === 'x-ray' && Object.hasOwn(VisualizerRegistry, slug) && VisualizerRegistry[slug]
    document.title = lesson
      ? 'Day ' + two(lesson.day) + ' · ' + lesson.title + ' · Techgrep'
      : chapter
        ? 'Ch. ' + two(chapter.order) + ' · ' + chapter.title.replace(/`/g, '') + ' · Techgrep'
        : ((model && model.name) || (track && track.name) || titles[pathname] || 'Page unavailable') +
          ' · Techgrep'
  }, [pathname, hash])
  const isReader = pathname.includes('/day-') || /^\/handbook\/.+/.test(pathname)
  return (
    <>
      <Navigation dark={dark} toggle={() => setDark((d) => !d)} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/handbook"
          element={
            <Suspense fallback={<div className="loading">Opening handbook…</div>}>
              <HandbookHome />
            </Suspense>
          }
        />
        <Route
          path="/handbook/:slug"
          element={
            <Suspense fallback={<div className="loading">Opening chapter…</div>}>
              <HandbookChapterView />
            </Suspense>
          }
        />
        <Route
          path="/playground"
          element={
            <Suspense fallback={<div className="loading">Opening playground…</div>}>
              <PlaygroundPage />
            </Suspense>
          }
        />
        <Route path="/tracks" element={<Tracks />} />
        <Route path="/tracks/:slug/:day?" element={<TrackView />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/x-ray/:id?" element={<XRayLab />} />
        <Route path="*" element={<Missing />} />
      </Routes>
      {!isReader && <Footer />}
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
