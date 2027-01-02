import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/national-park';
import '@fontsource-variable/libre-franklin';
import './style.css';
import Topography from './react-bits/Topography/Topography';
import Masonry from './react-bits/Masonry/Masonry';
import { athletics, blurb, cv, highlights, nursing, photos, projects } from './content';

const NAV = [
  ['#/nursing', 'Nursing'],
  ['#/athletics', 'Athletics'],
  ['#/gallery', 'Gallery'],
  ['#/cv', 'CV']
];

// Stops along the hero trail, as % of the map
const WAYPOINTS = [
  { href: '#/nursing', name: 'Nursing', note: 'ICU references and tools', x: 12, y: 78 },
  { href: '#/athletics', name: 'Athletics', note: 'Training and gear', x: 38, y: 50 },
  { href: '#/gallery', name: 'Gallery', note: `${photos.length} photographs`, x: 63, y: 66 },
  { href: '#/cv', name: 'CV', note: 'Work, education, research', x: 84, y: 30 }
];
const TRAIL = 'M-2 92 C4 90 8 84 12 78 S26 52 38 50 S54 70 63 66 S74 34 84 30 S98 16 103 8';

function useMedia(query) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const mq = matchMedia(query);
    const update = () => setMatches(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);
  return matches;
}

function useRoute() {
  const [route, setRoute] = useState(location.hash || '#/');
  useEffect(() => {
    const update = () => {
      setRoute(location.hash || '#/');
      scrollTo(0, 0);
    };
    addEventListener('hashchange', update);
    return () => removeEventListener('hashchange', update);
  }, []);
  return route;
}

const Contours = props => (
  <Topography color="#9a5427" lightMode speed={0} morph={0} parallax={0} glow={0} depthOfField={0} {...props} />
);

function Header({ route }) {
  return (
    <header className="site-header">
      <a className="home-link" href="#/">Luke Wass</a>
      <nav aria-label="Main">
        {NAV.map(([href, name]) => (
          <a key={href} href={href} aria-current={route === href ? 'page' : undefined}>{name}</a>
        ))}
        <a href="https://github.com/wassupluke/">GitHub</a>
      </nav>
    </header>
  );
}

function Home() {
  const small = useMedia('(max-width: 48rem)');
  // Widths follow each photo's shape, so every row lines up with nothing cropped
  const rows = small
    ? [highlights.slice(0, 1), highlights.slice(1, 3), highlights.slice(3)]
    : [highlights.slice(0, 2), highlights.slice(2)];
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>Luke Wass</h1>
          <p dangerouslySetInnerHTML={{ __html: blurb }} />
        </div>
        <div className="map">
          <Contours />
          <svg className="trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={TRAIL} />
          </svg>
          <ul className="waypoints">
            {WAYPOINTS.map(({ href, name, note, x, y }, i) => (
              <li key={href} style={{ left: `${x}%`, top: `${y}%`, '--i': i }}>
                <a href={href}>
                  <strong>{name}</strong>
                  <span>{note}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sign">
        <h2>Things I’ve built</h2>
        <ul>
          {projects.map(({ text, link, meta }) => (
            <li key={text}>
              <a href={link}>
                <strong>{text}</strong>
                <span>{meta}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="highlights">
        <h2>Photo highlights</h2>
        {rows.map((row, i) => (
          <div className="photo-row" key={i}>
            {row.map(({ id, img, alt, width, height }) => (
              <a key={id} href={`#/gallery/${id}`} style={{ flexGrow: width / height, aspectRatio: width / height }}>
                <img src={img} alt={alt} loading="lazy" />
              </a>
            ))}
          </div>
        ))}
        <a className="button" href="#/gallery">See all {photos.length} photos</a>
      </section>
    </>
  );
}

const PageHead = ({ title, children }) => (
  <div className="page-head">
    <Contours mouseInteraction={false} clickEffect="none" intro={false} />
    <div>
      <h1>{title}</h1>
      {children}
    </div>
  </div>
);

const Page = ({ page, children }) => (
  <>
    <PageHead title={page.title}>{children}</PageHead>
    <div className="page">
      {page.intro && <div className="prose intro" dangerouslySetInnerHTML={{ __html: page.intro }} />}
      {page.sections.map(({ heading, html }) => (
        <section key={heading}>
          <h2>{heading}</h2>
          <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
        </section>
      ))}
    </div>
  </>
);

const Gallery = ({ photo }) => (
  <>
    <PageHead title="Photography" />
    <div className="gallery">
      <Masonry items={photos} initialOpenId={photo} columnWidth={300} gap={8} radius={3} draggable={false} stagger={0.02} />
    </div>
  </>
);

const PAGES = {
  '#/nursing': ['Nursing', () => <Page page={nursing} />],
  '#/athletics': ['Athletics', () => <Page page={athletics} />],
  '#/gallery': ['Gallery', Gallery],
  '#/cv': ['CV', () => (
    <Page page={cv}>
      <a className="button" href="/cv.html">Open the printable version</a>
    </Page>
  )]
};

function App() {
  const route = useRoute();
  // #/gallery/<file> opens that photo
  const [, page, photo] = route.split('/');
  const [title, View] = PAGES[`#/${page}`] ?? [null, Home];
  useEffect(() => {
    document.title = title ? `${title} | Luke Wass` : 'Luke Wass';
  }, [title]);
  return (
    <>
      <Header route={`#/${page}`} />
      <main key={route}><View photo={photo} /></main>
      <footer>
        <p>Whatever you do, work at it with all your heart, as working for the Lord, not for men.</p>
        <p>© {new Date().getFullYear()} Luke Wass. This is a test design. <a href="/">Go to the current site</a></p>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
