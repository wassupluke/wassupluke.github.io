// All copy comes from the site's root .md files, so the two sites can't drift apart.
import { marked } from 'marked';
import indexMd from '../../index.md?raw';
import nursingMd from '../../nursing.md?raw';
import athleteMd from '../../athlete.md?raw';
import photographyMd from '../../photography.md?raw';
import cvMd from '../../cv.md?raw';

const ROUTES = {
  'index.html': '#/',
  'nursing.html': '#/nursing',
  'athlete.html': '#/athletics',
  'photography.html': '#/gallery',
  'cv.html': '#/cv'
};

function parse(md) {
  const { body } = new DOMParser().parseFromString(marked.parse(md), 'text/html');
  body.querySelectorAll('a[href]').forEach(a => {
    const route = ROUTES[a.getAttribute('href')];
    if (route) a.setAttribute('href', route);
  });
  return body;
}

const photo = file => `/images/photography/${file}`;

// Split a page into its intro and one section per h2
function toPage(md) {
  const body = parse(md);
  const title = body.querySelector('h1').textContent;
  body.querySelector('h1').remove();
  const page = { title, intro: '', sections: [] };
  for (const node of body.children) {
    if (node.tagName === 'H2') page.sections.push({ heading: node.textContent, html: '' });
    else if (page.sections.length) page.sections.at(-1).html += node.outerHTML;
    else page.intro += node.outerHTML;
  }
  return page;
}

export const nursing = toPage(nursingMd);
export const athletics = toPage(athleteMd);
export const cv = toPage(cvMd);

const home = parse(indexMd);
export const blurb = home.querySelector('p:not(.tagline)').innerHTML;

const PROJECT_PHOTOS = {
  'Six Second STEMI': 'mayo-gonda-peace-plaza.jpg',
  'Recipe Emailer': 'wine-corks-basket.jpg',
  'Endurance Coaching': 'graceful-grit-road-signs.jpg',
  'This Site': 'trail-sign-stonecoal.jpg',
  'Claude Courses': 'footbridge-over-creek.jpg',
  'AI Digest': 'alaska-peaks-aerial.jpg',
  'ASV Bible Visualizer': 'antique-books-shelf.jpg'
};

export const projects = [...home.querySelectorAll('a.card')].map(card => {
  const text = card.querySelector('h3').textContent;
  return {
    text,
    link: card.getAttribute('href'),
    meta: card.querySelector('p').textContent,
    image: photo(PROJECT_PHOTOS[text] ?? 'teton-rainbow.jpg')
  };
});

export const highlights = [...home.querySelectorAll('.photo-strip img')].map(img => ({
  image: `/${img.getAttribute('src')}`,
  label: img.alt,
  alt: img.alt,
  link: '#/gallery'
}));

export const photos = [...parse(photographyMd).querySelectorAll('.gallery-item img')].map(img => {
  const file = img.getAttribute('src').split('/').pop();
  const [width, height] = __PHOTO_SIZES__[file] ?? [];
  return { id: file, img: photo(file), alt: img.alt, title: img.alt, width, height };
});
