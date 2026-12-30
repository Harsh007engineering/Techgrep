import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, BookOpen, Code2 } from 'lucide-react'
import {
  findChapter,
  handbookChapters,
  handbookParts,
  topicUrl,
  trackUrl,
} from './handbook/content'
import { CodePlayground } from './runner/CodePlayground'
import { two } from './types'
import './handbook/handbook.css'

export function PlaygroundPage() {
  const [params, setParams] = useSearchParams()
  const presetSlug = params.get('preset') || 'flexbox-in-css'
  const topic = findChapter(presetSlug) || handbookChapters[0]

  return (
    <main className="pg-page">
      <div className="pg-head">
        <div>
          <div className="eyebrow">
            <Code2 size={15} />
            Interactive In-Browser IDE
          </div>
          <h1>Live Code Playground</h1>
          <p className="lead" style={{ maxWidth: 680 }}>
            Edit, format, and execute any example from the{' '}
            <strong>Full-Stack Web Development Handbook</strong> directly in your browser — live
            HTML/CSS/JS preview, JavaScript console, isolated Node.js &amp; Express HTTP tester, and
            MongoDB shell powered by <code>mingo</code>.
          </p>
        </div>
        <div className="row">
          <Link className="btn" to={topicUrl(topic.slug)}>
            <BookOpen size={15} />
            Read Topic {two(topic.order)}
          </Link>
          <Link className="btn" to={trackUrl()}>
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
            value={topic.slug}
            onChange={(e) => setParams({ preset: e.target.value })}
          >
            {handbookParts.map((part) => (
              <optgroup key={part.id} label={`Chapter ${part.order}: ${part.title}`}>
                {handbookChapters
                  .filter((c) => c.part === part.id)
                  .map((c) => (
                    <option key={c.slug} value={c.slug}>
                      Topic {two(c.order)} — {c.title.replace(/`/g, '')} ({c.sandbox.mode.toUpperCase()})
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
      </div>

      <CodePlayground
        key={topic.slug}
        spec={topic.sandbox}
        title={topic.sandbox.title}
        description={topic.sandbox.description}
        persistKey={`playground:${topic.slug}`}
        fullHeight
      />
    </main>
  )
}
