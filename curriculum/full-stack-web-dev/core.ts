import { lesson, check as c, scenario as s } from './author'

export const core = [
  lesson({
    day: 2,
    title: 'Make the invite form accessible',
    style: 'Incident',
    runner: 'html',
    xray: 'dom',
    preset: { delegate: true, inspect: 'label' },
    brief:
      'Support keeps receiving empty invitations. The example address vanishes as soon as the visitor types, leaving no field name or instructions.',
    goal: 'Make the label focus the email field. Require a valid address named email, connect its help text with ARIA and submit the form from the Send button.',
    experiment:
      'Click the email label. Connect its for attribute to the input id and click again. Watch which element gets focus.',
    predict: [
      'What happens when someone clicks a disconnected label?',
      'The field stays unfocused',
      'The browser guesses the nearest field',
      0,
      'A label needs a matching for and id, or an input nested inside it. Visual proximity has no effect on the focus target.',
    ],
    under: [
      'The label names a control. A description supplies extra instructions, and name becomes the key in FormData. Each has a different job.',
      'Click the label, Tab through the controls and run checkValidity(). If the field never appears in FormData, check for a missing name or a disabled input.',
      'Native validation improves feedback. Validate the email again at the API boundary because a client can send an arbitrary request.',
    ],
    hints: [
      'Which attributes let the browser connect two siblings without relying on their position?',
      'Use for on label, id on input, and aria-describedby on the input pointing to the paragraph. An email input knows about malformed addresses.',
      'The browser focuses the input through its label. required rules out the empty value and a submit button dispatches the form event.',
    ],
    starter: `<form>
  <label>Work email</label>
  <input type="text" placeholder="name@example.org">
  <p id="help">Use your company address.</p>
  <button type="button">Send invite</button>
</form>`,
    solution: [
      ['<label>', '<label for="address">'],
      ['type="text"', 'type="email" id="address" name="email"\n    required aria-describedby="help"'],
      ['type="button"', 'type="submit"'],
    ],
    checks: [
      s(
        'The visible label targets the input',
        `let activated=false;$('input').onclick=()=>activated=true;await click('label');return text('label').length>0&&$('label').control===$('input')&&activated`,
      ),
      s(
        'Blank and malformed addresses fail validation',
        `const f=$('input');f.value='';const empty=f.validity.valueMissing;f.value='abc';return empty&&f.validity.typeMismatch`,
      ),
      c(
        'Screen readers can find the address instructions',
        `$('input').getAttribute('aria-describedby')?.split(' ').includes('help')&&text('#help').includes('company')`,
      ),
      s(
        'A valid email reaches the submitted form data',
        `let email; $('form').onsubmit=e=>{e.preventDefault();email=new FormData(e.target).get('email')};$('input').value='lee@company.org';await click('button');return eq(email,'lee@company.org')`,
      ),
    ],
  }),
  lesson({
    day: 3,
    title: 'Stop a card from overflowing',
    style: 'Incident',
    runner: 'css',
    xray: 'layout',
    preset: { content: true, container: 300, padding: 24 },
    brief:
      'A checkout summary extends beyond the payment column. Removing the padding would make it harder to read.',
    goal: 'Make .summary fill its .rail without spilling. Keep 24px padding on every side and a visible 2px border, even when the rail shrinks.',
    fixture: `<div class="rail"><article class="summary"><strong>Order total</strong><p>$48.00</p></article></div>`,
    experiment:
      'Set the container to 300px. Toggle Content-box off and compare the outside edge with the green boundary.',
    predict: [
      'How wide is a content-box with width 300px, padding 24px and border 2px?',
      '300px',
      '352px',
      1,
      'The declared width covers only the content. Both sides add 24px of padding and 2px of border, for a total of 352px.',
    ],
    under: [
      'An element has a content area, padding, border and margin. With border-box the specified width budgets room for the first three. Margins stay outside.',
      'Read the box diagram under Computed styles. Compare getBoundingClientRect().width with the parent’s clientWidth before hiding overflow.',
      'Reusable components usually use border-box so a designer can add breathing room without renegotiating the column width.',
    ],
    hints: [
      'Which part of the box does width measure by default?',
      'Change the sizing model on .summary. Keep width relative to the parent so another column width works.',
      'border-box includes both borders and padding in the 100% width. The browser now shrinks the content area to compensate.',
    ],
    starter: `.rail {
  width: 300px;
  background: #dae5ff;
}
.summary {
  width: 100%;
  box-sizing: content-box;
  border: 2px solid #2860ed;
  padding: 24px;
  background: #f3f7ff;
}`,
    solution: [['content-box', 'border-box']],
    checks: [
      c(
        'The card matches the 300px rail',
        `eq($('.summary').offsetWidth,300)&&$('.rail').scrollWidth===300`,
      ),
      s(
        'It still fits a 215px sidebar',
        `$('.rail').style.width='215px';return eq($('.summary').offsetWidth,215)`,
      ),
      c(
        'The total keeps its 24px inset and 2px border',
        `eq(css('.summary').padding,'24px')&&eq(css('.summary').borderWidth,'2px')&&css('.summary').borderStyle!=='none'`,
      ),
    ],
  }),
  lesson({
    day: 4,
    title: 'Align a flexible toolbar',
    style: 'Build from spec',
    runner: 'css',
    xray: 'layout',
    preset: { layout: 'flex', gap: 16, align: 'flex-start' },
    brief:
      'A document toolbar has a title and two actions. Editors need the actions grouped at the far edge even when the title is short.',
    goal: 'Use flexbox to center all three controls vertically. Keep a 16px gap between buttons, push them to the right and let a long title truncate with an ellipsis.',
    fixture: `<section class="bar"><h2>Draft plan</h2><button>Share</button><button>Save</button></section>`,
    experiment:
      'Change Justify from flex-start to space-between. Increase Gap, then shrink the container to see which rule runs out of room first.',
    predict: [
      'Which axis does align-items control in a horizontal flex row?',
      'Vertical cross axis',
      'Horizontal main axis',
      0,
      'The main axis follows flex-direction. align-items moves items across that direction, so center lines up their vertical midpoints here.',
    ],
    under: [
      'A flex row distributes available space on one axis. An auto margin collects spare space before justify-content gets a turn.',
      'Flex items default to an automatic minimum size. If a long label pushes actions out, try min-width: 0 on the label and inspect its scrollWidth.',
      'A toolbar is a good one-dimensional layout. Group related actions and reserve the shrinking part for text.',
    ],
    hints: [
      'Which item should absorb all spare horizontal space?',
      'Give the heading margin-right: auto and min-width: 0. Use gap on the row and combine overflow, white-space and text-overflow on the title.',
      'An auto end margin pushes only the buttons away. The zero minimum allows the title to shrink, and the ellipsis advertises clipped text.',
    ],
    starter: `.bar {
  background: #edf3ff;
  height: 80px;
  display: flex;
  align-items: flex-start;
  gap: 4px;
}
h2 { margin: 0; }`,
    solution: [
      ['flex-start', 'center'],
      ['gap: 4px', 'gap: 16px'],
      [
        'h2 { margin: 0; }',
        `h2 {
  margin: 0 auto 0 0;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}`,
      ],
    ],
    checks: [
      c(
        'Each item is vertically centered in the flex row',
        `css('.bar').display==='flex'&&all('.bar > *').every(n=>Math.abs(n.getBoundingClientRect().top+n.offsetHeight/2-$('.bar').getBoundingClientRect().top-40)<1)`,
      ),
      s(
        'Save touches the end and actions are 16px apart',
        `const [a,b]=all('button').map(n=>n.getBoundingClientRect());return eq(Math.round((b.left-a.right)*100)/100,16)&&Math.abs(b.right-$('.bar').getBoundingClientRect().right)<0.01`,
      ),
      s(
        'A long label truncates before it displaces the controls',
        `$('.bar').style.width='290px';$('h2').textContent='Quarterly retrospective '.repeat(6);return $('.bar').scrollWidth===290&&css('h2').textOverflow==='ellipsis'&&$('h2').scrollWidth>$('h2').clientWidth`,
      ),
    ],
  }),
  lesson({
    day: 5,
    title: 'Build a photo contact sheet',
    style: 'Refactor',
    runner: 'css',
    xray: 'layout',
    preset: { layout: 'grid', container: 510 },
    brief:
      'A photographer adds new images every week. Hard-coded positions leave holes when another image arrives.',
    goal: 'Replace the per-item placement with three equal grid tracks and 12px gaps. Let the featured shot span two columns and new shots flow into the next free slot.',
    fixture: `<section class="gallery"><div class="hero">Alps</div><div>Kyoto</div><div>Oslo</div><div>Udaipur</div><div>Moab</div></section>`,
    experiment:
      'Choose Grid and change Gap. Watch the three tracks share the remaining space at different container widths.',
    predict: [
      'Does a 12px gap count toward the space divided into fr units?',
      'Yes, it is added to each track',
      'No, gaps come out first',
      1,
      'Grid removes the two gaps before it shares the remaining content width among the three flexible tracks.',
    ],
    under: [
      'Grid defines columns and rows on the parent. A span occupies several tracks, including intervening gaps. The auto-placement algorithm finds a home for subsequent children.',
      'If a long word forces one track wider, change 1fr to minmax(0, 1fr) and decide how text inside each cell should wrap.',
      'Use Grid when rows and columns should line up across several items. Leave placement automatic for collections whose size changes.',
    ],
    hints: [
      'Define the structure once on the gallery and override only the featured tile.',
      'Use repeat with three minmax tracks. The hero can span two grid columns without hard-coding a row.',
      'The spanning tile occupies two units plus one 12px gap. Removing the explicit fourth position restores document order for auto-placement.',
    ],
    starter: `.gallery {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 4px;
}
.gallery > div {
  padding: 8px;
  background: #deebff;
  border-radius: 6px;
}
.hero { background: #9fc1ff; }
.gallery > :nth-child(4) { grid-row: 4; }`,
    solution: [
      ['2fr 1fr', 'repeat(3, minmax(0, 1fr))'],
      ['gap: 4px', 'gap: 12px'],
      ['.gallery > :nth-child(4) { grid-row: 4; }', '.hero { grid-column: span 2; }'],
    ],
    checks: [
      c(
        'Three equal columns share the available width',
        `css('.gallery').display==='grid'&&css('.gallery').gridTemplateColumns.split(' ').length===3&&all('.gallery div').slice(1).every(el=>Math.abs(el.offsetWidth-($('.gallery').clientWidth-24)/3)<1)`,
      ),
      c(
        'The lead photo covers two tracks and a gap',
        `css('.gallery').gap==='12px'&&Math.abs($('.hero').offsetWidth-2*all('.gallery div')[1].offsetWidth-12)<=1`,
      ),
      s(
        'New photos start a third row with no holes',
        `const g=$('.gallery'),cells=all('.gallery div');g.append(cells[2].cloneNode(true));return cells[2].offsetTop===cells[4].offsetTop && g.lastElementChild.offsetLeft===cells[0].offsetLeft && Math.abs(g.lastElementChild.getBoundingClientRect().top-cells[2].getBoundingClientRect().bottom-12)<0.5`,
      ),
    ],
  }),
  lesson({
    day: 6,
    title: 'Design a responsive results page',
    style: 'Incident',
    runner: 'css',
    xray: 'layout',
    preset: { viewport: 640, utilities: 'grid grid-cols-1 md:grid-cols-2' },
    brief:
      'On phones, the filter rail consumes the entire viewport. On desktop the results should sit beside it.',
    goal: 'Stack the sidebar above results below 768px. At 768px and wider use a 220px sidebar, a 20px gap and a results column that fills the remaining width.',
    fixture: `<main><aside>Region · Category · Price</aside><section>24 results for “Cabins”</section></main>`,
    experiment:
      'Slide the viewport through 768px. Compare the md badge with @md while keeping the container narrow.',
    predict: [
      'At exactly 768px, does min-width: 768px match?',
      'Yes',
      'Only above 768px',
      0,
      'min-width includes the boundary. Test the width on either side of every breakpoint to catch off-by-one behavior.',
    ],
    under: [
      'A media query conditionally participates in the cascade. Start with the smallest useful layout, then add space-dependent changes later in the sheet.',
      'Check the actual frame width, not the monitor size. At the boundary inspect which rule wins and whether long content can shrink.',
      'Choose a breakpoint by resizing until the content needs a new arrangement. Device names age more quickly than layout constraints.',
    ],
    hints: [
      'What should remain if the browser ignores every media query?',
      'Use a single-column base. A min-width rule can introduce a fixed 220px track followed by a flexible track.',
      'Reversing max-width to min-width places the side-by-side layout on wide displays. minmax protects narrow flexible content.',
    ],
    starter: `main { display: grid; gap: 20px; }
aside, section { padding: 14px; background: #e7efff; }
@media (max-width: 768px) {
  main { grid-template-columns: 300px 1fr; }
}`,
    solution: [
      ['max-width', 'min-width'],
      ['300px 1fr', '220px minmax(0, 1fr)'],
    ],
    checks: [
      c(
        'Phone results fit without horizontal scroll',
        `$('section').offsetTop>$('aside').offsetTop&&document.documentElement.scrollWidth===innerWidth`,
        360,
      ),
      c(
        'Filters are above results just below the breakpoint',
        `$('section').offsetTop>$('aside').offsetTop&&$('aside').clientWidth===$('main').clientWidth`,
        767,
      ),
      c(
        'Sidebar and results align at the boundary',
        `$('aside').offsetWidth===220&&$('section').offsetTop===$('aside').offsetTop&&$('section').offsetLeft-$('aside').offsetLeft===240`,
        768,
      ),
      c(
        'Results fill the remaining desktop space',
        `eq($('section').offsetWidth,$('main').clientWidth-240)`,
        1170,
      ),
    ],
  }),
  lesson({
    day: 7,
    title: 'Scope a theme without duplication',
    style: 'Refactor',
    runner: 'css',
    xray: 'layout',
    preset: { utilities: 'text-blue-600 bg-bay p-card' },
    brief:
      'Two teams share a badge component. An urgent status needs a different accent without changing every badge on the page.',
    goal: 'Drive the text and border of .badge with --accent. Set the global color to #245bea, override it inside .urgent with #be263b, and fall back to black if the token is absent.',
    fixture: `<p><span class="badge">Queued</span></p><p class="urgent"><span class="badge">Blocked</span></p>`,
    experiment:
      'Type bg-bay and p-card in the translator. Inspect how each declaration reads a named variable.',
    predict: [
      'A child inherits --accent from .urgent. Which value wins over :root?',
      'The first declaration in the file',
      'The nearest inherited value',
      1,
      'A custom property is inherited from the parent unless the element has its own winning declaration. A local override travels only through that subtree.',
    ],
    under: [
      'Custom properties hold values in the cascade. var() resolves the current value where it is used, so one rule can serve many themes.',
      'A fallback covers a missing variable. It cannot fix a defined token containing a value that is invalid for the destination property. Inspect the computed value on the badge itself.',
      'Name tokens after roles such as accent and danger. A redesign then changes a small set of decisions instead of unrelated selectors.',
    ],
    hints: [
      'Which part of the badge should vary, and which style can stay shared?',
      'Put --accent on :root and .urgent. Use var(--accent, black) in color and let currentColor supply the border.',
      'currentColor references the final text color. Updating a parent token changes both surfaces without another badge rule.',
    ],
    starter: `.badge {
  display: inline-block;
  padding: 6px 12px;
  border: 2px solid #999;
  border-radius: 18px;
  color: #245bea;
}
.urgent .badge { color: red; }`,
    solution: [
      ['2px solid #999', '2px solid currentColor'],
      ['color: #245bea', 'color: var(--accent, black)'],
      ['.urgent .badge { color: red; }', ':root { --accent: #245bea; }\n.urgent { --accent: #be263b; }'],
    ],
    checks: [
      c(
        'Normal and urgent badges have distinct palettes',
        `eq(all('.badge').map(n=>css(n).color),['rgb(36, 91, 234)','rgb(190, 38, 59)'])`,
      ),
      s(
        'Changing a parent token updates border and ink together',
        `$('.urgent').style.setProperty('--accent','#123456');const b=css('.urgent .badge');return eq(b.color,'rgb(18, 52, 86)')&&eq(b.borderTopColor,b.color)&&css('.badge').color!==b.color`,
      ),
      s(
        'Without an inherited token, the badge falls back to black',
        `document.documentElement.style.setProperty('--accent','initial');return eq(css('.badge').color,'rgb(0, 0, 0)')`,
      ),
    ],
  }),
]
