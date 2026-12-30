import type { DiagramId } from './types'

export function HandbookDiagram({ id, caption }: { id: DiagramId; caption?: string }) {
  return (
    <figure className="hb-diagram">
      {id === 'box-model' && (
        <div
          className="hb-box-model"
          role="img"
          aria-label="CSS Box Model showing Margin, Border, Padding, and Content layers"
        >
          <div className="bm-layer bm-margin">
            <span>Margin</span>
            <div className="bm-layer bm-border">
              <span>Border</span>
              <div className="bm-layer bm-padding">
                <span>Padding</span>
                <div className="bm-content">Content</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {id === 'flex-axes' && (
        <svg
          viewBox="0 0 560 220"
          className="hb-svg"
          role="img"
          aria-label="Flexbox main axis, cross axis, flex container, and flex items"
        >
          <defs>
            <marker id="arr-red" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L6,3 z" fill="var(--red)" />
            </marker>
          </defs>
          <text x="275" y="20" textAnchor="middle" fill="var(--green)" fontSize="12" fontWeight="600">
            main size
          </text>
          <line
            x1="70"
            y1="28"
            x2="480"
            y2="28"
            stroke="var(--green)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <text
            x="30"
            y="112"
            textAnchor="middle"
            fill="var(--green)"
            fontSize="12"
            fontWeight="600"
            transform="rotate(-90 30 112)"
          >
            cross size
          </text>
          <rect
            x="70"
            y="42"
            width="410"
            height="122"
            rx="10"
            fill="var(--wash)"
            stroke="var(--text)"
            strokeWidth="2.5"
          />
          <rect
            x="88"
            y="58"
            width="120"
            height="90"
            rx="8"
            fill="var(--tint)"
            stroke="var(--border)"
            strokeWidth="2"
          />
          <text x="148" y="108" textAnchor="middle" fill="var(--text)" fontSize="22" fontWeight="700">
            1
          </text>
          <text x="148" y="138" textAnchor="middle" fill="var(--muted)" fontSize="11">
            flex item
          </text>
          <rect
            x="224"
            y="58"
            width="238"
            height="90"
            rx="8"
            fill="var(--tint)"
            stroke="var(--border)"
            strokeWidth="2"
          />
          <text x="343" y="108" textAnchor="middle" fill="var(--text)" fontSize="22" fontWeight="700">
            2
          </text>
          <text x="343" y="138" textAnchor="middle" fill="var(--muted)" fontSize="11">
            flex item
          </text>
          <line
            x1="70"
            y1="103"
            x2="510"
            y2="103"
            stroke="var(--red)"
            strokeWidth="2.2"
            markerEnd="url(#arr-red)"
          />
          <text x="518" y="96" fill="var(--red)" fontSize="11" fontWeight="600">
            main axis
          </text>
          <line
            x1="275"
            y1="42"
            x2="275"
            y2="196"
            stroke="var(--red)"
            strokeWidth="2"
            markerEnd="url(#arr-red)"
          />
          <text x="285" y="198" fill="var(--red)" fontSize="11" fontWeight="600">
            cross axis
          </text>
          <text x="70" y="182" fill="var(--accent)" fontSize="11">
            main start
          </text>
          <text x="480" y="182" textAnchor="end" fill="var(--accent)" fontSize="11">
            main end
          </text>
          <text x="488" y="50" fill="var(--green)" fontSize="11">
            cross start
          </text>
          <text x="488" y="160" fill="var(--green)" fontSize="11">
            cross end
          </text>
          <text x="155" y="182" fill="var(--secondary)" fontSize="11" fontWeight="600">
            flex container
          </text>
        </svg>
      )}

      {id === 'flex-justify' && (
        <div
          className="hb-flex-gallery"
          role="img"
          aria-label="Visual comparison of CSS justify-content values"
        >
          {[
            'flex-start',
            'flex-end',
            'center',
            'space-between',
            'space-around',
            'space-evenly',
          ].map((name) => (
            <div key={name} className="hb-flex-row">
              <code>justify-content: {name};</code>
              <div className="hb-flex-track" style={{ justifyContent: name }}>
                <span style={{ width: '16%' }}>1</span>
                <span style={{ width: '12%' }}>2</span>
                <span style={{ width: '20%' }}>3</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {id === 'flex-align' && (
        <div
          className="hb-align-grid"
          role="img"
          aria-label="Visual comparison of CSS align-items values"
        >
          {['flex-start', 'flex-end', 'center', 'stretch', 'baseline'].map((name) => (
            <div key={name} className="hb-align-card">
              <code>{name}</code>
              <div className="hb-align-track" style={{ alignItems: name }}>
                {name === 'baseline' ? (
                  <>
                    <span style={{ fontSize: 12, paddingTop: 10 }}>text</span>
                    <span style={{ fontSize: 9, paddingTop: 4 }}>text</span>
                    <span style={{ fontSize: 16, paddingTop: 14 }}>text</span>
                  </>
                ) : name === 'stretch' ? (
                  <>
                    <span>1</span>
                    <span>2</span>
                    <span>3</span>
                  </>
                ) : (
                  <>
                    <span style={{ height: 44 }}>1</span>
                    <span style={{ height: 28 }}>2</span>
                    <span style={{ height: 52 }}>3</span>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {id === 'dom-tree' && (
        <div className="hb-dom-tree" role="img" aria-label="DOM tree structure for an HTML page">
          <ul>
            <li>
              <code>document</code>
              <ul>
                <li>
                  <code>html</code>
                  <ul>
                    <li>
                      <code>head</code>
                      <ul>
                        <li>
                          <code>title</code> → &ldquo;My Page&rdquo;
                        </li>
                      </ul>
                    </li>
                    <li>
                      <code>body</code>
                      <ul>
                        <li>
                          <code>h1</code> → &ldquo;Hello World&rdquo;
                        </li>
                        <li>
                          <code>p</code> → &ldquo;Welcome to the DOM&rdquo;
                        </li>
                      </ul>
                    </li>
                  </ul>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      )}

      {id === 'event-loop' && (
        <svg
          viewBox="0 0 600 180"
          className="hb-svg"
          role="img"
          aria-label="JavaScript event loop connecting call stack, Web APIs, microtask queue, and macrotask queue"
        >
          <rect
            x="20"
            y="24"
            width="140"
            height="120"
            rx="10"
            fill="var(--wash)"
            stroke="var(--border)"
            strokeWidth="2"
          />
          <text x="90" y="48" textAnchor="middle" fill="var(--text)" fontSize="13" fontWeight="700">
            Call Stack
          </text>
          <rect x="36" y="64" width="108" height="28" rx="6" fill="var(--tint)" stroke="var(--accent)" />
          <text x="90" y="82" textAnchor="middle" fill="var(--accent)" fontSize="11" fontWeight="600">
            main()
          </text>
          <rect x="36" y="100" width="108" height="28" rx="6" fill="var(--surface)" stroke="var(--line)" />
          <text x="90" y="118" textAnchor="middle" fill="var(--secondary)" fontSize="11">
            console.log()
          </text>

          <rect
            x="230"
            y="24"
            width="140"
            height="64"
            rx="10"
            fill="var(--wash)"
            stroke="var(--border)"
            strokeWidth="2"
          />
          <text x="300" y="50" textAnchor="middle" fill="var(--text)" fontSize="13" fontWeight="700">
            Web / Node APIs
          </text>
          <text x="300" y="70" textAnchor="middle" fill="var(--muted)" fontSize="11">
            setTimeout, fetch, I/O
          </text>

          <rect
            x="430"
            y="24"
            width="150"
            height="56"
            rx="10"
            fill="var(--green-bg)"
            stroke="var(--green)"
            strokeWidth="1.8"
          />
          <text x="505" y="48" textAnchor="middle" fill="var(--green)" fontSize="12" fontWeight="700">
            Microtask Queue
          </text>
          <text x="505" y="66" textAnchor="middle" fill="var(--text)" fontSize="10.5">
            Promise .then / await
          </text>

          <rect
            x="430"
            y="96"
            width="150"
            height="56"
            rx="10"
            fill="var(--tint)"
            stroke="var(--accent)"
            strokeWidth="1.8"
          />
          <text x="505" y="120" textAnchor="middle" fill="var(--accent)" fontSize="12" fontWeight="700">
            Task Queue
          </text>
          <text x="505" y="138" textAnchor="middle" fill="var(--text)" fontSize="10.5">
            setTimeout, events
          </text>

          <rect
            x="220"
            y="108"
            width="160"
            height="40"
            rx="20"
            fill="var(--surface)"
            stroke="var(--accent)"
            strokeWidth="2"
          />
          <text x="300" y="132" textAnchor="middle" fill="var(--accent)" fontSize="12" fontWeight="700">
            Event Loop
          </text>
          <line x1="162" y1="56" x2="226" y2="56" stroke="var(--muted)" strokeWidth="2" />
          <line x1="372" y1="56" x2="426" y2="56" stroke="var(--muted)" strokeWidth="2" />
          <line x1="428" y1="128" x2="382" y2="128" stroke="var(--accent)" strokeWidth="2" />
          <line x1="218" y1="128" x2="162" y2="128" stroke="var(--accent)" strokeWidth="2" />
        </svg>
      )}

      {id === 'http-flow' && (
        <svg
          viewBox="0 0 600 130"
          className="hb-svg"
          role="img"
          aria-label="HTTP request and response flow through client, Express middleware, route handler, and database"
        >
          {[
            { x: 16, label: 'Client', sub: 'Browser / curl', col: 'var(--accent)', bg: 'var(--tint)' },
            { x: 168, label: 'Middleware', sub: 'app.use(next)', col: 'var(--text)', bg: 'var(--wash)' },
            { x: 320, label: 'Route Handler', sub: 'app.get / post', col: 'var(--green)', bg: 'var(--green-bg)' },
            { x: 472, label: 'Database', sub: 'MongoDB', col: 'var(--text)', bg: 'var(--wash)' },
          ].map((box) => (
            <g key={box.label}>
              <rect
                x={box.x}
                y="26"
                width="112"
                height="72"
                rx="10"
                fill={box.bg}
                stroke={box.col === 'var(--text)' ? 'var(--border)' : box.col}
                strokeWidth="2"
              />
              <text
                x={box.x + 56}
                y="56"
                textAnchor="middle"
                fill={box.col}
                fontSize="12.5"
                fontWeight="700"
              >
                {box.label}
              </text>
              <text x={box.x + 56} y="76" textAnchor="middle" fill="var(--secondary)" fontSize="11">
                {box.sub}
              </text>
            </g>
          ))}
          {[128, 280, 432].map((x) => (
            <g key={x}>
              <line x1={x} y1="50" x2={x + 38} y2="50" stroke="var(--accent)" strokeWidth="2" />
              <text x={x + 19} y="44" textAnchor="middle" fill="var(--accent)" fontSize="9.5">
                req →
              </text>
              <line x1={x + 38} y1="76" x2={x} y2="76" stroke="var(--green)" strokeWidth="2" />
              <text x={x + 19} y="92" textAnchor="middle" fill="var(--green)" fontSize="9.5">
                ← res
              </text>
            </g>
          ))}
        </svg>
      )}

      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
