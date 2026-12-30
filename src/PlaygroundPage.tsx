import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, BookOpen, Code2 } from 'lucide-react'
import { handbookChapters, handbookParts, findChapter } from './handbook/content'
import { CodePlayground } from './runner/CodePlayground'
import { two } from './types'
import './handbook/handbook.css'

export function PlaygroundPage() {
  const [params, setParams] = useSearchParams()
  const presetSlug = params.get('preset') || 'flexbox-in-css'
  const chapter = findChapter(presetSlug) || handbookChapters[0]

  return (
    <main className="pg-page">
      <div className="pg-head">
        <div>
          <div className="eyebrow">
            <Code2 size={15} />
            Interactive In-Browser Runner
          </div>
          <h1>Live Code Playground</h1>
          <p className="lead" style={{ maxWidth: 680 }}>
            Test, edit, and run any example from <strong>The Ultimate Web Development Handbook</strong>{' '}
            directly in your browser — HTML/CSS/JS live preview, JavaScript console, Node &amp; Express
            route tester, and MongoDB shell powered by <code>mingo</code>.
          </p>
        </div>
        <div className="row">
          <Link className="btn" to={`/handbook/${chapter.slug}`}>
            <BookOpen size={15} />
            Read Ch. {two(chapter.order)}
          </Link>
          <Link className="btn" to="/handbook">
            <ArrowLeft size={15} />
            All Chapters
          </Link>
        </div>
      </div>

      <div className="pg-controls">
        <label htmlFor="pg-preset">
          Load Handbook Example:
          <select
            id="pg-preset"
            value={chapter.slug}
            onChange={(e) => setParams({ preset: e.target.value })}
          >
            {handbookParts.map((part) => (
              <optgroup key={part.id} label={`${part.title} (${part.pages})`}>
                {handbookChapters
                  .filter((c) => c.part === part.id)
                  .map((c) => (
                    <option key={c.slug} value={c.slug}>
                      Ch. {two(c.order)} — {c.title.replace(/`/g, '')} ({c.sandbox.mode.toUpperCase()})
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
      </div>

      <CodePlayground
        key={chapter.slug}
        spec={chapter.sandbox}
        title={chapter.sandbox.title}
        description={chapter.sandbox.description}
        fullHeight
      />
    </main>
  )
}
