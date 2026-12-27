import { lesson, check as c } from './author'
export const foundations = [
  lesson({
    day: 1,
    title: 'Give a page structure',
    style: 'Build from spec',
    runner: 'html',
    brief:
      'A field guide looks fine on screen, but screen reader users can’t jump to the story. Give each region a purpose without changing the copy.',
    goal: 'Use a header with navigation, one main containing an article with an h1 and paragraph, and a footer. Keep the link working.',
    xray: 'dom',
    preset: { inspect: 'landmarks' },
    experiment:
      'Click the innermost button. Switch to generic divs and click again. Compare the event path with the list of landmarks.',
    predict: [
      'If every region is a div, what does a screen reader’s landmark list show?',
      'The same regions as the visual layout',
      'No landmarks from those divs',
      1,
      'A div only groups content. Native elements such as main and nav also expose a purpose to assistive technology.',
    ],
    under: [
      'HTML is a tree of elements. An opening tag starts a branch, a closing tag ends it, and the nested tags become children. Semantic tags give those branches meaning.',
      'Replace both ends of each div. Use the browser accessibility tree to check landmark names. An id is a link destination, not a role.',
      'A screen reader can jump straight to the main content. Native landmarks keep that navigation working even if the stylesheet fails.',
    ],
    hints: [
      'What would the outline look like with all styling removed?',
      'The top region wraps a nav. Put the story inside main and article, then move the last region outside main.',
      'The href points at the story id. Keeping both intact preserves in-page navigation while the new tags expose landmarks.',
    ],
    starter: `<div>
  <div><a href="#story">Field notes</a></div>
</div>
<div>
  <div id="story">
    <b>Mountain light</b>
    <p>The ridge turns gold at dawn.</p>
  </div>
</div>
<div>Trail Journal</div>`,
    solution: `<header>
  <nav><a href="#story">Field notes</a></nav>
</header>
<main>
  <article id="story">
    <h1>Mountain light</h1>
    <p>The ridge turns gold at dawn.</p>
  </article>
</main>
<footer>Trail Journal</footer>`,
    checks: [
      c(
        'Header navigation links to the story',
        `!!$('header nav a[href="#story"]') && text('nav a')==='Field notes' && !!$('#story')`,
      ),
      c('One main landmark contains the article', `all('main').length===1 && !!$('main article#story')`),
      c(
        'One level-one heading and the story text are preserved',
        `all('h1').length===1 && text('main article h1')==='Mountain light' && text('article p')==='The ridge turns gold at dawn.'`,
      ),
      c('The page footer sits outside the story', `text('footer')==='Trail Journal' && !$('main footer')`),
    ],
  }),
]
