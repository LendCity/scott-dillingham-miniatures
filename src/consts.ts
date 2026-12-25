export const BRAND_NAME = 'Scott Dillingham Miniatures';
export const SITE_TITLE =
  'Scott Dillingham | Handcrafted 1/12 Scale Miniatures';
export const SITE_DESCRIPTION =
  'Scott Dillingham builds museum-exhibited 1/12 scale miniature furniture by hand from hardwoods with traditional joinery. Commissions welcome.';

export function formatPageTitle(title?: string): string {
  if (!title || title === SITE_TITLE || title === BRAND_NAME) return SITE_TITLE;
  if (title.endsWith(` | ${BRAND_NAME}`) || title.includes(BRAND_NAME))
    return title;
  return `${title} | ${BRAND_NAME}`;
}

export const SITE_URL = 'https://scottdillinghamminiatures.com';
/** Absolute URL on this site with trailing slash stripped (`trailingSlash: always` on pages). */
export function absoluteUrl(path = "/"): string {
  const raw =
    path.startsWith("http://") || path.startsWith("https://")
      ? path
      : new URL(path.startsWith("/") ? path : `/${path}`, `${SITE_URL}/`).href;
  try {
    const url = new URL(raw);
    if (url.origin !== new URL(SITE_URL).origin) return raw;
    const pathname = url.pathname.replace(/\/+$/, "");
    return `${url.origin}${pathname}${url.search}${url.hash}`;
  } catch {
    return raw.replace(/\/+$/, "") || SITE_URL;
  }
}


/** Contact form destination (Resend `to`). */
export const CONTACT_TO_EMAIL = 'sedminiatures@gmail.com';
/** Visitor-visible From. Override with RESEND_FROM_EMAIL if Resend uses another verified domain. */
export const CONTACT_FROM_EMAIL =
  'Scott Dillingham Miniatures <hello@scottdillinghamminiatures.com>';

export const SITE_METADATA = {
  title: {
    default: SITE_TITLE,
    template: '%s | Scott Dillingham Miniatures',
  },
  description: SITE_DESCRIPTION,
  authors: [{ name: 'Scott Dillingham' }],
  creator: 'Scott Dillingham',
  publisher: 'Scott Dillingham Miniatures',
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: '/favicon/favicon.ico', sizes: '48x48' },
      { url: '/favicon/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
    ],
    apple: [{ url: '/favicon/apple-touch-icon.png', sizes: '180x180' }],
    shortcut: [{ url: '/favicon/favicon.ico' }],
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: 'Scott Dillingham Miniatures',
    images: [
      {
        url: '/og-image.jpg',
        width: 1600,
        height: 840,
        alt: '1/12 scale miniature Windsor dining set with bonsai, handcrafted by Scott Dillingham',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image' as const,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/og-image.jpg'],
    creator: '@scottdminiatures',
  },
};

// Navigation items
export const NAV_ITEMS = [
  { label: 'Gallery', href: '/gallery/' },
  { label: 'Workshop', href: '/workshop/' },
  { label: 'About', href: '/about/' },
  { label: 'Blog', href: '/blog/' },
  { label: 'Contact', href: '/contact/' },
];

// Footer links
export const FOOTER_LINKS = [
  {
    title: 'Explore',
    links: [
      { name: 'Gallery', href: '/gallery/' },
      { name: 'Commissions', href: '/commissions/' },
      { name: 'See the Work', href: '/visit/' },
      { name: 'Workshop', href: '/workshop/' },
      { name: 'About the Maker', href: '/about/' },
      { name: 'Blog', href: '/blog/' },
    ],
  },
  {
    title: 'Learn',
    links: [
      {
        name: 'Miniature Woodworking Guide',
        href: '/blog/complete-guide-1-12-scale-miniature-furniture/',
      },
      {
        name: 'Choosing Wood for Miniatures',
        href: '/blog/how-to-choose-wood-for-miniature-furniture/',
      },
      {
        name: 'Essential Tools',
        href: '/blog/essential-miniature-woodworking-tools/',
      },
      { name: 'All Articles', href: '/blog/' },
    ],
  },
  {
    title: 'Company',
    links: [
      { name: 'Contact', href: '/contact/' },
      { name: 'Terms of Service', href: '/terms-of-service/' },
      { name: 'Image License', href: '/image-license/' },
      { name: 'Privacy Policy', href: '/privacy-policy/' },
    ],
  },
];

// Social links
export const SOCIAL_LINKS = [
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/scottdillinghamminiatures/',
  },
  {
    name: 'Pinterest',
    href: 'https://www.pinterest.com/scottdillinghamminiatures/',
  },
];

export type GalleryAvailability = 'available' | 'commission' | 'museum';

export const GALLERY_STATUS: Record<
  GalleryAvailability,
  { label: string; cta: string; subject: string }
> = {
  available: { label: 'Available', cta: 'Inquire', subject: 'collection' },
  commission: {
    label: 'Commission only',
    cta: 'Commission',
    subject: 'commission',
  },
  museum: {
    label: 'Museum collection',
    cta: 'Commission a similar piece',
    subject: 'commission',
  },
};

export type GalleryItem = {
  id: string;
  title: string;
  seoTitle: string;
  alt: string;
  description: string;
  images: string[];
  category: string;
  wood: string;
  scale: string;
  relatedPost?: string;
  availability: GalleryAvailability;
  /** Maker-confirmed band only, for example "from $2,400". Leave unset until then. */
  priceLabel?: string;
  dimensions?: string;
  hours?: string;
};

/** Pixel size of each photo in public/images/gallery/. Update when a photo is replaced. */
export const GALLERY_IMAGE_SIZES: Record<string, { width: number; height: number }> = {
  '/images/gallery/tall-case-clock.webp': { width: 351, height: 730 },
  '/images/gallery/highboy-dresser.webp': { width: 487, height: 722 },
  '/images/gallery/four-poster-bed.webp': { width: 907, height: 907 },
  '/images/gallery/maloof-rocking-chair.webp': { width: 906, height: 1347 },
  '/images/gallery/hepplewhite-shield-back-chair.webp': { width: 906, height: 1347 },
  '/images/gallery/moser-continuous-arm-chair.webp': { width: 906, height: 1358 },
  '/images/gallery/shaker-d-ring-table.webp': { width: 907, height: 538 },
};

export function piecePath(id: string): string {
  return `/gallery/${id}/`;
}

export function galleryContactHref(
  availability: GalleryAvailability,
  pieceId?: string,
): string {
  const { subject } = GALLERY_STATUS[availability];
  const params = new URLSearchParams();
  if (pieceId) params.set('piece', pieceId);
  if (subject === 'commission') {
    const query = params.toString();
    return query ? `/commissions/?${query}` : '/commissions/';
  }
  params.set('subject', subject);
  return `/contact/?${params.toString()}`;
}

/** Booked shows only. Leave empty until a date is confirmed. */
export const UPCOMING_SHOWS: {
  name: string;
  when: string;
  where: string;
  href?: string;
}[] = [];

// Gallery items. priceLabel, dimensions, and hours stay off until the maker supplies them.
export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'tall-case-clock',
    title: 'Simon Willard Tall Case Clock Style',
    seoTitle: '1:12 Simon Willard-Style Tall Case Clock',
    alt: '1/12 scale Simon Willard style tall-case clock in Honduras mahogany with arched hood, pierced fretwork, brass finials, and Roman-numeral dial by Scott Dillingham',
    description:
      'Scott Dillingham made this 1:12 scale Simon Willard-style tall case clock in Honduras mahogany. The case has cross-band inlay, bracket feet, an arched hood with pierced fretwork, and three brass finials. The Roman-numeral dial includes moon-phase markings. This piece is in the KSB Miniatures Collection in Maysville, Kentucky.',
    images: ['/images/gallery/tall-case-clock.webp'],
    category: 'Clocks',
    wood: 'Honduras Mahogany',
    scale: '1:12',
    relatedPost: '/blog/miniature-tall-case-clocks/',
    availability: 'museum' as const,
  },
  {
    id: 'highboy-dresser',
    title: 'Queen Anne Style Highboy',
    seoTitle: '1:12 Queen Anne Highboy',
    alt: '1/12 scale Queen Anne highboy in black walnut with bonnet top, carved fan, brass pulls, and cabriole legs by Scott Dillingham',
    description:
      'This 1:12 scale Queen Anne-style highboy is made from black walnut. The bonnet has a split scrolling crest, and the graduated drawers have dovetailed construction and brass pulls. Look for the carved fan on the lower case and the cabriole legs with ball-and-claw feet.',
    images: ['/images/gallery/highboy-dresser.webp'],
    category: 'Dressers & Cabinets',
    wood: 'Black Walnut',
    scale: '1:12',
    relatedPost: '/blog/miniature-highboy-makers-guide/',
    availability: 'available' as const,
  },
  {
    id: 'four-poster-bed',
    title: 'Shaker Style Pencil Post Bed',
    seoTitle: '1:12 Shaker Pencil-Post Bed',
    alt: '1/12 scale Shaker pencil-post bed in cherry with tapered posts, canopy frame, and circular-cutout headboard by Scott Dillingham',
    description:
      'This 1:12 scale Shaker pencil-post bed is made from cherry. Four tapered octagonal posts support the canopy frame with mortise-and-tenon joints. The headboard has a curved top and a circular cutout.',
    images: ['/images/gallery/four-poster-bed.webp'],
    category: 'Beds',
    wood: 'Cherry',
    scale: '1:12',
    relatedPost: '/blog/building-miniature-four-poster-bed/',
    availability: 'available' as const,
  },
  {
    id: 'maloof-rocking-chair',
    title: 'Sam Maloof Style Rocking Chair',
    seoTitle: '1:12 Maloof-Style Rocking Chair',
    alt: '1/12 scale Sam Maloof style rocking chair in Brazilian rosewood with sculpted arms, spindle back, and long rockers by Scott Dillingham',
    description:
      'This 1:12 scale rocking chair is Scott Dillingham’s interpretation of a Sam Maloof design. Scott shaped the arms and long rockers from Brazilian rosewood and used an oil finish. The chair rocks in miniature. This piece is in the KSB Miniatures Collection in Maysville, Kentucky.',
    images: ['/images/gallery/maloof-rocking-chair.webp'],
    category: 'Chairs',
    wood: 'Brazilian Rosewood',
    scale: '1:12',
    relatedPost: '/blog/arts-and-crafts-miniature-furniture/',
    availability: 'museum' as const,
  },
  {
    id: 'hepplewhite-shield-back-chair',
    title: 'Hepplewhite Shield Back Style Chair',
    seoTitle: '1:12 Hepplewhite Shield-Back Chair',
    alt: '1/12 scale Hepplewhite shield-back chair in mahogany with carved splat and gray-green upholstered seat by Scott Dillingham',
    description:
      'This 1:12 scale Hepplewhite-style chair is made from mahogany with a hand-carved pierced splat in the shield-shaped back. The chair has mortise-and-tenon joints, tapered legs, and a gray-green upholstered seat. This piece is in the KSB Miniatures Collection in Maysville, Kentucky.',
    images: ['/images/gallery/hepplewhite-shield-back-chair.webp'],
    category: 'Chairs',
    wood: 'Mahogany',
    scale: '1:12',
    relatedPost: '/blog/federal-period-miniature-furniture/',
    availability: 'museum' as const,
  },
  {
    id: 'moser-continuous-arm-chair',
    title: 'Thomas Moser Continuous Arm Style Chair',
    seoTitle: '1:12 Moser-Style Continuous Arm Chair',
    alt: '1/12 scale Thomas Moser continuous-arm chair in ash and cherry with spindle back and splayed legs by Scott Dillingham',
    description:
      'This 1:12 scale continuous-arm chair is a Thomas Moser-style interpretation of the Windsor chair, built from ash and cherry with an oil finish. A hand-shaped arm sweeps around the spindle back above a contoured seat and splayed legs. The chair uses mortise-and-tenon joinery.',
    images: ['/images/gallery/moser-continuous-arm-chair.webp'],
    category: 'Chairs',
    wood: 'Ash & Cherry',
    scale: '1:12',
    relatedPost: '/blog/shaker-style-miniature-furniture/',
    availability: 'commission' as const,
  },
  {
    id: 'shaker-d-ring-table',
    title: 'Shaker Style D-Ring Table',
    seoTitle: '1:12 Shaker D-Ring Table',
    alt: '1/12 scale Shaker D-ring extension dining table in cherry with rounded ends and tapered legs by Scott Dillingham',
    description:
      'This 1:12 scale Shaker D-ring dining table is made from cherry with an oil finish. Two removable extension leaves let it change from a compact four-seater to a longer table. Maple sliding dovetails guide the leaves without visible hardware.',
    images: ['/images/gallery/shaker-d-ring-table.webp'],
    category: 'Tables',
    wood: 'Cherry',
    scale: '1:12',
    relatedPost: '/blog/shaker-style-miniature-furniture/',
    availability: 'available' as const,
  },
];

// FAQ data for miniature furniture
export const FAQ_DATA = [
  {
    question: 'What scale are your miniature furniture pieces?',
    answer:
      'All pieces are built in <a href="/blog/complete-guide-1-12-scale-miniature-furniture/">1:12 scale</a> (also known as one-inch scale), which is the most popular scale for dollhouse collectors. This means one inch in the miniature equals one foot in real life. A six-foot tall highboy becomes a six-inch masterpiece. For how to choose between scales, see the <a href="/blog/understanding-dollhouse-scales/">best scale for dollhouse building guide (1:12 vs 1:24)</a>.',
  },
  {
    question: 'Are these made from kits?',
    answer:
      'Absolutely not. Every piece is built entirely from scratch using fine hardwoods like mahogany, cherry, walnut, and maple. I use the same <a href="/blog/miniature-woodworking-joints/">traditional woodworking techniques</a> as full-size furniture makers: <a href="/blog/miniature-woodworking-joints/">hand-cut dovetails</a>, mortise and tenon joints, and hand-carved details. No kits, no laser cuts, no shortcuts. Learn more about the difference in our article on <a href="/blog/handcrafted-vs-kit-built-miniatures/">handcrafted vs kit-built miniatures</a>.',
  },
  {
    question: 'What types of wood do you use?',
    answer:
      'I work primarily with mahogany, cherry, walnut, maple, and oak. Each wood is selected for its grain pattern, workability at small scale, and historical accuracy to the period of furniture being reproduced. I also use exotic woods when a piece calls for it. Read our complete <a href="/blog/how-to-choose-wood-for-miniature-furniture/">guide to choosing wood for miniatures</a>.',
  },
  {
    question: 'How long does it take to build a single piece?',
    answer:
      'Depending on complexity, a single piece can take anywhere from 40 to over 200 hours. A simple <a href="/gallery/">rocking chair</a> might take 40-60 hours, while a complex piece like the <a href="/blog/john-goddard-block-front-secretary-desk-miniature/">John Goddard block-front secretary desk</a> can take 200+ hours due to the intricate shell carvings and dozens of tiny drawers.',
  },
  {
    question: 'Do you take custom commissions?',
    answer:
      'Yes, I welcome commission requests. Whether you want a specific period piece, a replica of a family heirloom, or a custom design, I am happy to discuss your vision. Use the <a href="/commissions/">commissions page</a> to describe the piece, your timing, and your budget, and I will reply from the studio. You can also browse the <a href="/gallery/">gallery</a> for pieces already finished.',
  },
  {
    question: 'How should I care for and display my miniature furniture?',
    answer:
      'Miniature furniture should be kept out of direct sunlight to prevent fading. Display cases with UV-protective glass are ideal. Handle pieces by their base or sturdiest parts, and keep them in a climate-controlled environment. The finish varies by piece. Ask the studio about caring for the finish on a specific piece. For detailed display and care tips, read our <a href="/blog/displaying-protecting-miniature-furniture-collection/">complete display guide</a>.',
  },
  {
    question: 'Do you ship internationally?',
    answer:
      'Yes. Each piece is carefully packed in custom-fitted foam and shipped in a rigid box to ensure safe arrival anywhere in the world. Full insurance is included with every shipment.',
  },
  {
    question:
      'What makes your miniatures different from mass-produced dollhouse furniture?',
    answer:
      'The difference is night and day. Mass-produced miniatures are typically made from resin, plastic, or laser-cut MDF. My pieces are hand-built from solid hardwoods using the same joinery techniques as full-size <a href="/blog/history-miniature-furniture-royal-courts-modern/">period furniture</a>. Every drawer opens, every door swings on hand-made hinges, and every detail is historically accurate. Learn more in our <a href="/blog/handcrafted-vs-kit-built-miniatures/">handcrafted vs kit-built miniatures</a> comparison. See the difference for yourself in our <a href="/gallery/">gallery</a>.',
  },
];
