import type { DiagramId } from './types'

export function HandbookDiagram({ id, caption }: { id: DiagramId; caption?: string }) {
  return (
    <figure className="hb-diagram">
      {id === 'box-model' && (
        <div className="hb-box-model" role="img" aria-label="CSS Box Model showing Margin, Border, Padding, and Content layers">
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
        <svg viewBox="0 0 560 220" className="hb-svg" role="img" aria-label="Flexbox main axis, cross axis, flex container, and flex items">
          <defs>
            <marker id="arr-red" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L6,3 z" fill="#dc2626" />
            </marker>
            <marker id="arr-blue" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L6,3 z" fill="var(--accent)" />
            </marker>
          </defs>
          <text x="275" y="20" textAnchor="middle" fill="#04754c" fontSize="12" fontWeight="600">main size</text>
          <line x1="70" y1="28" x2="480" y2="28" stroke="#04754c" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="30" y="112" textAnchor="middle" fill="#04754c" fontSize="12" fontWeight="600" transform="rotate(-90 30 112)">cross size</text>
          <rect x="70" y="42" width="410" height="122" rx="10" fill="var(--wash)" stroke="var(--text)" strokeWidth="2.5" />
          <rect x="88" y="58" width="120" height="90" rx="8" fill="var(--tint)" stroke="var(--border)" strokeWidth="2" />
          <text x="148" y="108" textAnchor="middle" fill="var(--text)" fontSize="22" fontWeight="700">1</text>
          <text x="148" y="138" textAnchor="middle" fill="var(--muted)" fontSize="11">flex item</text>
          <rect x="224" y="58" width="238" height="90" rx="8" fill="var(--tint)" stroke="var(--border)" strokeWidth="2" />
          <text x="343" y="108" textAnchor="middle" fill="var(--text)" fontSize="22" fontWeight="700">2</text>
          <text x="343" y="138" textAnchor="middle" fill="var(--muted)" fontSize="11">flex item</text>
          <line x1="70" y1="103" x2="518" y2="103" stroke="#dc2626" strokeWidth="2.2" markerEnd="url(#arr-red)" />
          <text x="524" y="96" fill="#dc2626" fontSize="11" fontWeight="600">main axis</text>
          <line x1="275" y1="42" x2="275" y2="196" stroke="#dc2626" strokeWidth="2" markerEnd="url(#arr-red)" />
          <text x="285" y="198" fill="#dc2626" fontSize="11" fontWeight="600">cross axis</text>
          <text x="70" y="182" fill="var(--accent)" fontSize="11">main start</text>
          <text x="480" y="182" textAnchor="end" fill="var(--accent)" fontSize="11">main end</text>
          <text x="488" y="50" fill="#04754c" fontSize="11">cross start</text>
          <text x="488" y="160" fill="#04754c" fontSize="11">cross end</text>
          <text x="155" y="182" fill="var(--secondary)" fontSize="11" fontWeight="600">flex container</text>
        </svg>
      )}

      {id === 'flex-justify' && (
        <div className="hb-flex-gallery" role="img" aria-label="Visual comparison of CSS justify-content values">
          {[
            { name: 'flex-start', cls: 'flex-start' },
            { name: 'flex-end', cls: 'flex-end' },
            { name: 'center', cls: 'center' },
            { name: 'space-between', cls: 'space-between' },
            { name: 'space-around', cls: 'space-around' },
            { name: 'space-evenly', cls: 'space-evenly' },
          ].map((row) => (
            <div key={row.name} className="hb-flex-row">
              <code>justify-content: {row.name};</code>
              <div className="hb-flex-track" style={{ justifyContent: row.cls }}>
                <span style={{ width: '16%' }}>1</span>
                <span style={{ width: '12%' }}>2</span>
                <span style={{ width: '20%' }}>3</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {id === 'flex-align' && (
        <div className="hb-align-grid" role="img" aria-label="Visual comparison of CSS align-items values">
          {[
            { name: 'flex-start', align: 'flex-start' },
            { name: 'flex-end', align: 'flex-end' },
            { name: 'center', align: 'center' },
            { name: 'stretch', align: 'stretch' },
            { name: 'baseline', align: 'baseline' },
          ].map((item) => (
            <div key={item.name} className="hb-align-card">
              <code>{item.name}</code>
              <div className="hb-align-track" style={{ alignItems: item.align }}>
                {item.name === 'baseline' ? (
                  <>
                    <span style={{ fontSize: 12, paddingTop: 10 }}>text</span>
                    <span style={{ fontSize: 9, paddingTop: 4 }}>text</span>
                    <span style={{ fontSize: 16, paddingTop: 14 }}>text</span>
                  </>
                ) : item.name === 'stretch' ? (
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
                          <code>title</code> → &ldquo;DOM Example&rdquo;
                        </li>
                      </ul>
                    </li>
                    <li>
                      <code>body</code>
                      <ul>
                        <li>
                          <code>h1</code> → &ldquo;Hello, DOM!&rdquo;
                        </li>
                        <li>
                          <code>p</code> → &ldquo;This is a paragraph.&rdquo;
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

      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
