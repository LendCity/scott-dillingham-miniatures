import {
  CONTACT_TO_EMAIL,
  GALLERY_ITEMS,
  GALLERY_STATUS,
  galleryContactHref,
  SITE_DESCRIPTION,
  SITE_URL,
  SOCIAL_LINKS,
} from '@/consts';

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const PERSON_ID = `${SITE_URL}/about/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const KSB_MUSEUM_ID = `${SITE_URL}/#ksb-miniatures-collection`;

export const IMAGE_LICENSE_URL = `${SITE_URL}/image-license/`;
export const IMAGE_ACQUIRE_LICENSE_URL = `${SITE_URL}/contact/`;
export const IMAGE_COPYRIGHT_NOTICE = `© ${new Date().getFullYear()} Scott Dillingham Miniatures. All rights reserved.`;
export const IMAGE_CREDIT_TEXT = 'Scott Dillingham Miniatures';

type ImageObjectOpts = {
  url: string;
  caption?: string;
  description?: string;
};

/** Google Image License metadata (Search Console ImageObject fields). */
export function imageObject({ url, caption, description }: ImageObjectOpts) {
  const desc = description || caption;
  return {
    '@type': 'ImageObject',
    url,
    contentUrl: url,
    ...(caption ? { caption, name: caption } : {}),
    ...(desc ? { description: desc } : {}),
    creditText: IMAGE_CREDIT_TEXT,
    creator: personRef(),
    copyrightHolder: personRef(),
    copyrightNotice: IMAGE_COPYRIGHT_NOTICE,
    license: IMAGE_LICENSE_URL,
    acquireLicensePage: IMAGE_ACQUIRE_LICENSE_URL,
  };
}

const PERSON_KNOWS_ABOUT = [
  'Miniature Furniture',
  '1/12 Scale Miniatures',
  'Traditional Woodworking',
  'Period Furniture Reproductions',
  'Dollhouse Furniture',
  'Miniature Woodworking',
];

export function personRef() {
  return { '@id': PERSON_ID };
}

export function organizationRef() {
  return { '@id': ORGANIZATION_ID };
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function personNode() {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: 'Scott Dillingham',
    url: `${SITE_URL}/about/`,
    disambiguatingDescription:
      'Handcrafted 1/12 scale period miniature furniture maker and master cabinetmaker whose museum-exhibited hardwood works reside in the KSB Miniatures Collection in Maysville, Kentucky.',
    description:
      'Scott Dillingham is a museum-exhibited craftsman who builds museum-quality 1/12 scale hardwood miniature furniture by hand, using traditional joinery. Three of his pieces are part of the KSB Miniatures Collection in Maysville, Kentucky.',
    jobTitle: 'Museum-Exhibited Master Miniature Furniture Craftsman',
    knowsAbout: PERSON_KNOWS_ABOUT,
    sameAs: SOCIAL_LINKS.map((s) => s.href),
    worksFor: organizationRef(),
  };
}

export function organizationNode() {
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: 'Scott Dillingham Miniatures',
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    logo: imageObject({
      url: `${SITE_URL}/layout/sdmlogo.webp`,
      caption: 'Scott Dillingham Miniatures wordmark',
      description: 'Scott Dillingham Miniatures wordmark on a dark background',
    }),
    image: imageObject({
      url: `${SITE_URL}/og-image.jpg`,
      caption:
        '1/12 scale miniature Windsor dining set with bonsai, handcrafted by Scott Dillingham',
    }),
    email: CONTACT_TO_EMAIL,
    founder: personRef(),
    sameAs: SOCIAL_LINKS.map((s) => s.href),
    knowsAbout: [
      'Miniature Furniture',
      '1/12 Scale Miniatures',
      'Dollhouse Furniture',
      'Miniature Woodworking',
      'Handcrafted Miniatures',
      'Period Furniture Reproductions',
      'Museum-Quality Miniatures',
      'Custom Miniature Furniture Commissions',
    ],
    // No published prices anywhere on the site — do not emit Product.
    // Catalog is Service (commissions) + VisualArtwork availability Offers.
    hasOfferCatalog: offerCatalogNode(),
  };
}

export function websiteNode() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: 'Scott Dillingham Miniatures',
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: 'en',
    publisher: organizationRef(),
  };
}

export function normalizePageUrl(url: string): string {
  if (url === SITE_URL || url === `${SITE_URL}/`) return `${SITE_URL}/`;
  return url.endsWith('/') ? url : `${url}/`;
}

export function webPageId(url: string): string {
  return `${normalizePageUrl(url)}#webpage`;
}

export function breadcrumbId(url: string): string {
  return `${normalizePageUrl(url)}#breadcrumb`;
}

type SpeakableSection = { cssSelector: string };

export function webPageNode(opts: {
  url: string;
  name: string;
  description: string;
  speakable?: SpeakableSection[];
  primaryImage?: ImageObjectOpts;
}) {
  const url = normalizePageUrl(opts.url);
  return {
    '@type': 'WebPage',
    '@id': webPageId(url),
    url,
    name: opts.name,
    description: opts.description,
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    about: organizationRef(),
    publisher: organizationRef(),
    breadcrumb: { '@id': breadcrumbId(url) },
    ...(opts.primaryImage
      ? { primaryImageOfPage: imageObject(opts.primaryImage) }
      : {}),
    ...(opts.speakable?.length
      ? {
          speakable: opts.speakable.map((section) => ({
            '@type': 'SpeakableSpecification',
            cssSelector: section.cssSelector,
          })),
        }
      : {}),
  };
}

export function breadcrumbListNode(
  url: string,
  itemListElement: Array<Record<string, unknown>>,
) {
  return {
    '@type': 'BreadcrumbList',
    '@id': breadcrumbId(url),
    itemListElement,
  };
}

export function ksbMuseumNode() {
  return {
    '@type': 'Museum',
    '@id': KSB_MUSEUM_ID,
    name: 'KSB Miniatures Collection',
    url: 'https://www.ksbminiaturescollection.com/',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Maysville',
      addressRegion: 'KY',
      addressCountry: 'US',
    },
  };
}

type GalleryItem = (typeof GALLERY_ITEMS)[number];

const OFFER_AVAILABILITY: Record<GalleryItem['availability'], string> = {
  available: 'https://schema.org/InStock',
  commission: 'https://schema.org/PreOrder',
  museum: 'https://schema.org/SoldOut',
};

export const COMMISSION_SERVICE_ID = `${SITE_URL}/contact/#commission-service`;

export function artworkPageUrl(item: Pick<GalleryItem, 'id'>): string {
  return `${SITE_URL}/gallery/${item.id}/`;
}

export function artworkId(item: Pick<GalleryItem, 'id'>): string {
  return `${artworkPageUrl(item)}#artwork`;
}

/** Availability only — no price is published on the site. Do not emit Product. */
function artworkOffer(item: GalleryItem) {
  const isMuseum = item.availability === 'museum';
  return {
    '@type': 'Offer',
    url: isMuseum
      ? artworkPageUrl(item)
      : `${SITE_URL}${galleryContactHref(item.availability, item.id)}`,
    availability: OFFER_AVAILABILITY[item.availability],
    seller: organizationRef(),
  };
}

function commissionServiceNode() {
  return {
    '@type': 'Service',
    '@id': COMMISSION_SERVICE_ID,
    name: 'Custom Miniature Furniture Commissions',
    description:
      'Commission a custom handcrafted 1/12 scale miniature furniture piece. Period reproductions, family heirloom replicas, or custom designs. Museum-held uniques are not for sale.',
    provider: organizationRef(),
    url: `${SITE_URL}/commissions/`,
  };
}

function catalogArtworkRef(item: GalleryItem) {
  return {
    '@type': 'VisualArtwork',
    '@id': artworkId(item),
    name: item.title,
    url: artworkPageUrl(item),
  };
}

function catalogArtworkOffer(item: GalleryItem) {
  return {
    ...artworkOffer(item),
    itemOffered: catalogArtworkRef(item),
  };
}

/** Honest catalog: commissions as Service, unique pieces as VisualArtwork. No prices. */
function offerCatalogNode() {
  const available = GALLERY_ITEMS.filter((item) => item.availability === 'available');
  const commission = GALLERY_ITEMS.filter((item) => item.availability === 'commission');

  return {
    '@type': 'OfferCatalog',
    name: 'Miniature furniture commissions and available work',
    itemListElement: [
      {
        '@type': 'OfferCatalog',
        name: 'Custom miniature furniture commissions',
        numberOfItems: 1 + commission.length,
        itemListElement: [
          {
            '@type': 'Offer',
            url: `${SITE_URL}/commissions/`,
            availability: OFFER_AVAILABILITY.commission,
            seller: organizationRef(),
            itemOffered: commissionServiceNode(),
          },
          ...commission.map(catalogArtworkOffer),
        ],
      },
      {
        '@type': 'OfferCatalog',
        name: 'Available 1/12 scale miniature furniture',
        numberOfItems: available.length,
        itemListElement: available.map(catalogArtworkOffer),
      },
    ],
  };
}

export function visualArtworkNode(item: GalleryItem) {
  const inKsb = item.availability === 'museum';
  const imageCaption =
    item.alt ??
    `${item.title} — handcrafted 1/12 scale miniature in ${item.wood} by Scott Dillingham`;
  const additionalProperty: Record<string, unknown>[] = [
    { '@type': 'PropertyValue', name: 'Scale', value: item.scale },
    { '@type': 'PropertyValue', name: 'Category', value: item.category },
    {
      '@type': 'PropertyValue',
      name: 'Availability',
      value: GALLERY_STATUS[item.availability].label,
    },
    {
      '@type': 'PropertyValue',
      name: 'Construction Method',
      value: 'Entirely handcrafted using traditional joinery',
    },
  ];
  if (item.dimensions) {
    additionalProperty.push({
      '@type': 'PropertyValue',
      name: 'Dimensions',
      value: item.dimensions,
    });
  }
  if (item.hours) {
    additionalProperty.push({
      '@type': 'PropertyValue',
      name: 'Hours',
      value: item.hours,
    });
  }
  if (item.priceLabel) {
    additionalProperty.push({
      '@type': 'PropertyValue',
      name: 'Price',
      value: item.priceLabel,
    });
  }
  const artwork: Record<string, unknown> = {
    '@type': 'VisualArtwork',
    '@id': artworkId(item),
    name: item.title,
    description: stripHtml(item.description),
    url: artworkPageUrl(item),
    identifier: item.id,
    artform: 'Miniature furniture',
    artMedium: item.wood,
    material: item.wood,
    creator: personRef(),
    copyrightHolder: personRef(),
    image: item.images.map((src) =>
      imageObject({
        url: `${SITE_URL}${src}`,
        caption: imageCaption,
      }),
    ),
    offers: artworkOffer(item),
    additionalProperty,
  };

  if (inKsb) {
    artwork.contentLocation = { '@id': KSB_MUSEUM_ID };
  }

  return artwork;
}

export function galleryCollectionNode(items: GalleryItem[]) {
  const hasKsb = items.some((item) => item.availability === 'museum');

  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...(hasKsb ? [ksbMuseumNode()] : []),
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/gallery/#collection`,
        name: 'Handcrafted 1/12 Scale Miniature Furniture Collection — Sam Maloof, Hepplewhite, Shaker & More',
        description:
          'Browse museum-exhibited 1/12 scale miniature furniture by Scott Dillingham. Pieces in the KSB Miniatures Collection are not for sale; other works are available or offered by commission. Built entirely by hand from fine hardwoods using traditional joinery.',
        url: `${SITE_URL}/gallery/`,
        inLanguage: 'en',
        isPartOf: { '@id': WEBSITE_ID },
        about: organizationRef(),
        publisher: organizationRef(),
        breadcrumb: { '@id': breadcrumbId(`${SITE_URL}/gallery/`) },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: items.length,
          itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: visualArtworkNode(item),
          })),
        },
      },
    ],
  };
}

export function aboutProfilePageNode() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${SITE_URL}/about/#profile`,
    url: `${SITE_URL}/about/`,
    name: 'About Scott Dillingham, Miniature Furniture Maker',
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    publisher: organizationRef(),
    breadcrumb: { '@id': breadcrumbId(`${SITE_URL}/about/`) },
    mainEntity: personRef(),
  };
}

type HowToSpec = {
  name: string;
  description: string;
  steps: { name: string; text: string }[];
};

/** Step-by-step posts only — headings and copy taken from the articles. */
const BLOG_HOWTO: Record<string, HowToSpec> = {
  'building-miniature-four-poster-bed': {
    name: 'How to Build a Miniature Four-Poster Bed at 1/12 Scale',
    description:
      'Major steps for a 1/12 scale four-poster: period style, post turning, headboard, rail joinery, canopy frame, and fabric draping.',
    steps: [
      {
        name: 'Choose a style and period',
        text: 'Decide the period before cutting wood. Queen Anne, Chippendale, Federal, and Victorian beds need different turning profiles, carving, and proportions. Start from reference images or measured drawings of a specific full-scale bed, then scale to 1/12.',
      },
      {
        name: 'Turn the four posts',
        text: 'Turn the posts on a miniature lathe from straight-grained hardwood blanks about 3/16 to 1/4 inch square. Rough to round, lay out the profile, and turn matching sections on all four posts before moving on. Carve fluting or acanthus after the post leaves the lathe.',
      },
      {
        name: 'Build the headboard',
        text: 'Connect the head posts with a headboard suited to the period: a scrolled Chippendale panel from thin stock, a Federal framed panel, or a simple curved board for earlier beds.',
      },
      {
        name: 'Join the rails',
        text: 'Join side and end rails to the posts with small mortise-and-tenon joints. Dry-fit for squareness, then glue in stages so the posts stand vertical and the frame sits flat.',
      },
      {
        name: 'Build the canopy frame',
        text: 'Make the tester from thin hardwood strips joined at the corners with half-laps. It sits on the posts and carries curtains and valances. Add a shaped cornice when the style calls for it.',
      },
      {
        name: 'Select fabric and drape',
        text: 'Use fine-pattern or solid fabrics that drape at 1/12 scale. Hem curtains, cut valances, and layer mattress, sheets, and coverlet so the bed reads as a complete piece.',
      },
    ],
  },
  'miniature-woodworking-joints': {
    name: 'How to Cut Miniature Dovetail and Mortise-and-Tenon Joints',
    description:
      'Methods for hand-cutting dovetails, mortise and tenon, and other joints at 1/12 scale.',
    steps: [
      {
        name: 'Cut miniature dovetails',
        text: 'Use a pin-to-tail ratio near 1:7 at this scale. Reduce the number of pins versus full size and slightly widen them so they stay visible and structurally sound. Cut tails and pins with miniature saws and chisels, then dry-fit before glue.',
      },
      {
        name: 'Cut mortise and tenon joints',
        text: 'Chop or drill miniature mortises, then cut matching tenons with crisp shoulder lines. Peg the joint when the original would have been pegged. This joint resists racking on chairs, rails, and frames.',
      },
      {
        name: 'Use other scale-appropriate joints',
        text: 'Add tongue-and-groove, half-laps, and bridle joints where the full-size original used them. Practice on scrap until the fit is tight without crushing the tiny parts.',
      },
    ],
  },
  'scaling-down-furniture-plans': {
    name: 'How to Scale Furniture Plans Down to 1/12',
    description:
      'Process for turning full-size furniture dimensions into a working 1/12 scale plan, including non-linear adjustments.',
    steps: [
      {
        name: 'Find source material',
        text: 'Start with measured drawings, photographs that include at least one known dimension, or direct measurements from the original piece.',
      },
      {
        name: 'Do the basic math',
        text: 'For 1/12 scale, divide every real-world measurement in inches by 12. Convert in decimal inches and fractions so the numbers stay usable at the bench.',
      },
      {
        name: 'Adjust what does not scale linearly',
        text: 'Thin edges, moldings, turnings, and joinery often look wrong if you only divide by twelve. Reduce edge thickness slightly, simplify tiny molding fillets, and widen miniature dovetail pins.',
      },
      {
        name: 'Draw the miniature plan',
        text: 'Draw at actual miniature size (1:1 of the finished piece). Note wood species, grain direction, joint types, and assembly sequence on the plan.',
      },
      {
        name: 'Make a prototype',
        text: 'For complex or unfamiliar designs, build a prototype from inexpensive wood to test proportion, fit, and assembly before cutting good stock.',
      },
      {
        name: 'Deal with grain scale',
        text: 'Grain does not shrink. Choose the tightest-grained stock, prefer quarter-sawn faces, and accept that grain will still read slightly coarse at 1/12.',
      },
    ],
  },
  'setting-up-miniature-woodworking-workshop': {
    name: 'How to Set Up a Miniature Woodworking Workshop',
    description:
      'How to arrange a small-scale furniture workshop: bench, lighting, magnification, dust control, storage, and a finishing area.',
    steps: [
      {
        name: 'Set up the workbench',
        text: 'Use a bench about 2 to 4 inches higher than a standard desk so forearms rest at roughly 90 degrees. Keep a smooth, light, uncluttered surface about 24–36 inches wide.',
      },
      {
        name: 'Invest in lighting',
        text: 'Put bright task light over the work, ideally two adjustable LED lamps with CRI 90 or above, plus ambient light so there are no dark pockets.',
      },
      {
        name: 'Add magnification',
        text: 'Use a magnifying headband, a swing-arm magnifier lamp, or clip-on lenses for joinery, carving, and finish inspection.',
      },
      {
        name: 'Control dust and air',
        text: 'Collect dust at the source, filter the room air, and use personal protection. Miniature work still makes fine dust.',
      },
      {
        name: 'Organize storage',
        text: 'Give components, tools, wood, and hardware dedicated storage so the bench stays clear.',
      },
      {
        name: 'Create a finishing area',
        text: 'Keep finishing away from the cutting zone so dust does not land in wet coats. Ventilate solvents.',
      },
    ],
  },
  'finishing-techniques-miniature-furniture': {
    name: 'How to Finish Miniature Furniture at 1/12 Scale',
    description:
      'Surface prep, staining, French polish, lacquer, wax, and oil — applied in thin films so carved detail stays sharp.',
    steps: [
      {
        name: 'Prepare the surface',
        text: 'Sand through 220, 320, and 400 grit (600 on dense woods), with the grain. Raise the grain with a light water wipe, resand, and inspect under raking light and magnification.',
      },
      {
        name: 'Stain if needed',
        text: 'Use a small artist brush or cloth stick. Prefer alcohol dyes for miniature work. Build color with diluted coats rather than one heavy coat.',
      },
      {
        name: 'French polish for museum-quality work',
        text: 'Apply thin shellac with a small rubber in long grain-wise strokes. Build several sessions of 10–15 passes, then spirit off. This is the method used for the highest-quality pieces.',
      },
      {
        name: 'Use lacquer when polish is impractical',
        text: 'Airbrush thin mist coats at low pressure, sand between coats, then rub out after the film cures.',
      },
      {
        name: 'Wax or oil for a natural look',
        text: 'Paste wax suits Shaker and rustic pieces. Penetrating oils enhance grain — apply a tiny amount and wipe all excess immediately.',
      },
    ],
  },
};

export function getBlogHowTo(
  slug: string,
  opts: {
    title: string;
    description: string;
    image?: string;
    imageAlt?: string;
  },
): Record<string, unknown> | null {
  const spec = BLOG_HOWTO[slug];
  if (!spec) return null;

  const image = opts.image
    ? imageObject({
        url: opts.image.startsWith('http')
          ? opts.image
          : `${SITE_URL}${opts.image}`,
        caption: opts.imageAlt || opts.title,
      })
    : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: spec.name,
    description: spec.description,
    url: `${SITE_URL}/blog/${slug}/`,
    image,
    author: personRef(),
    step: spec.steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.name,
      text: step.text,
      url: `${SITE_URL}/blog/${slug}/`,
    })),
  };
}

export type FaqSpec = { question: string; answer: string };

/** Reusable FAQPage builder (strips any inline links/markup from answers). */
export function faqPageNode(faqs: ReadonlyArray<FaqSpec>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: stripHtml(item.answer),
      },
    })),
  };
}

// Every step restates terms-of-service §3 and §6 or the FAQ. Add no promises here.
export const COMMISSION_STEPS: ReadonlyArray<{ title: string; text: string }> = [
  {
    title: 'Consult',
    text: 'Tell me the piece, the period, and how you hope to use it. Commissions are subject to availability and acceptance.',
  },
  {
    title: 'Design and wood',
    text: 'Each piece begins with research into the original period furniture and scaled drawings. The hardwood is chosen for its grain, its workability at 1/12 scale, and its accuracy to the period.',
  },
  {
    title: 'Price, timing, and deposit',
    text: 'Pricing, timeline, and specifications are discussed and agreed before work begins. A deposit may be required. Each piece is priced on request.',
  },
  {
    title: 'Delivery',
    text: 'The finished piece is packed in custom-fitted foam in a rigid box and shipped with full insurance. International shipping is available.',
  },
];

export const COMMISSION_FAQ: ReadonlyArray<FaqSpec> = [
  {
    question: 'How long does a custom 1/12 scale miniature furniture commission take?',
    answer:
      'Depending on complexity, carving, and the number of drawers, a single piece typically takes from 40 hours to more than 200 hours at the bench. Specific timing is discussed and agreed before work begins.',
  },
  {
    question: 'Can I commission a piece similar to one in the KSB Miniatures Collection?',
    answer:
      'Yes. Unique works held in the KSB Miniatures Collection are not for sale, but similar period pieces — along with family-heirloom replicas and original designs — are built to commission subject to availability and acceptance.',
  },
  {
    question: 'How do pricing and deposits work for a custom commission?',
    answer:
      'Every piece is priced on request. Pricing, timeline, specifications, and any required deposit terms are discussed and agreed before work commences.',
  },
  {
    question: 'How are commissioned miniatures packed and shipped?',
    answer:
      'Each finished miniature is packed in custom-fitted foam inside a rigid box and shipped with full insurance. International shipping is available.',
  },
];

export function getCommissionHowTo() {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Commission Custom 1/12 Scale Miniature Furniture',
    description:
      'The four-step custom commission process from initial consultation and period design research through insured delivery.',
    url: `${SITE_URL}/commissions/`,
    author: personRef(),
    step: COMMISSION_STEPS.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.title,
      text: step.text,
      url: `${SITE_URL}/commissions/`,
    })),
  };
}

export function getCommissionFaq() {
  return faqPageNode(COMMISSION_FAQ);
}

/** FAQ blocks for high-impression posts — matched to visible FAQ accordions on each post. */
export const BLOG_FAQ: Record<string, FaqSpec[]> = {
  'understanding-dollhouse-scales': [
    {
      question: 'What is the best scale for dollhouse building, 1:12 or 1:24?',
      answer:
        '1:12 (1 inch = 1 foot) is best for fine joinery, carving, and the widest selection of furniture and accessories. 1:24 (1/2 inch = 1 foot) is best when you need a multi-room dollhouse in a compact footprint. Most builders should start at 1:12.',
    },
    {
      question: 'How big is 1:12 scale in inches and millimeters?',
      answer:
        'In 1:12 scale, 1 inch (25.4 mm) equals 1 foot (304.8 mm) in real life. An 81-inch interior door is 6.75 inches (171.5 mm) tall, an 8-foot ceiling is 8.0 inches (203.2 mm) high, a 30-inch dining table is 2.5 inches (63.5 mm) tall, and a 36-inch dining chair is 3.0 inches (76.2 mm) high.',
    },
    {
      question: 'What are typical room dimensions for a 1:12 vs 1:24 dollhouse?',
      answer:
        'A 12 ft x 16 ft room scales to 12 x 16 inches (305 x 406 mm) with an 8.0-inch ceiling at 1:12 scale, compared to 6 x 8 inches (152 x 203 mm) with a 4.0-inch ceiling at 1:24 scale.',
    },
    {
      question: 'What is the most common dollhouse scale?',
      answer:
        '1:12 (one-inch scale) is the worldwide collector and maker standard, including most miniature shows, museum collections, and commercial hardware lines.',
    },
    {
      question: 'Can I mix 1:12 and 1:24 furniture in one dollhouse?',
      answer:
        'No. Proportions clash immediately because 1:24 furniture is half the height and width of 1:12 pieces. Keep each scale in its own house or room box.',
    },
  ],
  'complete-guide-1-12-scale-miniature-furniture': [
    {
      question: 'How do you calculate 1:12 scale measurements?',
      answer:
        'Divide any real-world measurement in inches by 12, since one inch in the miniature equals one foot in real life. A 30-inch dining table becomes 2.5 inches tall, and a 36-inch dresser becomes 3 inches wide.',
    },
    {
      question: 'Why cannot every furniture thickness be divided strictly by 12?',
      answer:
        'Visual proportion does not scale linearly. A tabletop edge or molding divided strictly by 12 often looks heavy at 1:12 scale, so miniaturists shave slightly off edges and simplify tiny fillets to preserve the lightness of the original.',
    },
    {
      question: 'How tall are common 1:12 scale miniature furniture pieces?',
      answer:
        'At 1:12 scale, a dining chair stands about 3 inches tall with a 1.5-inch seat height, a writing desk is roughly 2.5 inches tall, a queen bed measures around 5 by 7 inches, and a tall-case clock is approximately 6.5 inches tall.',
    },
    {
      question: 'Why does wood grain matter so much at 1:12 scale?',
      answer:
        'Wood grain does not shrink when furniture is scaled down. Coarse, open-pored woods like oak look oversized at 1:12, so makers choose tight-grained hardwoods like cherry, hard maple, or boxwood.',
    },
  ],
  'how-to-choose-wood-for-miniature-furniture': [
    {
      question: 'What is the best wood for 1:12 scale miniature furniture?',
      answer:
        'Cherry is the most versatile hardwood for miniature furniture because its fine, even grain scales naturally, cuts cleanly, and deepens to a warm reddish-brown over time. Hard maple, walnut, pear, and boxwood are also top choices.',
    },
    {
      question: 'Why should you avoid oak, pine, and basswood for fine miniature furniture?',
      answer:
        'Oak has wide open pores that look oversized at 1:12 scale, softwoods like pine crush easily under clamps and show coarse grain, and craft-store basswood has a fuzzy texture that absorbs stain unevenly.',
    },
    {
      question: 'Which hardwood holds the sharpest carved and turned detail in miniature?',
      answer:
        'Boxwood has an almost invisible grain and turns or carves with crisp, ivory-like edges for finials, knobs, and slender legs. Fruitwoods such as pear deliver similar detail fidelity at lower cost.',
    },
    {
      question: 'How do you match wood species to historical furniture periods in miniature?',
      answer:
        'Use walnut, mahogany, or cherry for Queen Anne and Chippendale pieces; mahogany with light inlays for Federal and Hepplewhite; cherry or hard maple for Shaker work; and walnut, mahogany, or rosewood for Victorian reproductions.',
    },
  ],
  'miniature-woodworking-for-beginners': [
    {
      question: 'What is the best first project for miniature woodworking beginners?',
      answer:
        'Start with a simple Shaker-style bench with four legs, two stretchers, and a flat seat. It teaches accurate length cutting, basic joints, squareness, and surface finishing without complex curves or tiny drawers.',
    },
    {
      question: 'What starter tools do beginners need for miniature woodworking?',
      answer:
        'Start with a jeweler’s saw with 2/0 or 3/0 blades, a craft knife with fresh blades, needle files, 220–400 grit sandpaper, a fine 6-inch steel ruler, a 2-inch square, a pin vise, clothespins or binder clips, and a magnifying headband.',
    },
    {
      question: 'What common mistakes should miniature woodworking beginners avoid?',
      answer:
        'Avoid craft-store basswood in favor of fine-grained cherry or maple, never skip dry-fitting joints before gluing, apply minimal glue with a pin or toothpick, sand components before assembly, and build thin finish coats.',
    },
    {
      question: 'How do you apply glue cleanly on tiny 1:12 scale joints?',
      answer:
        'Dry-fit every joint first, then use a pin or toothpick to place a small controlled drop inside the joint. Excess squeeze-out is hard to clean at 1:12 scale and can ruin stain absorption.',
    },
  ],
  'essential-miniature-woodworking-tools': [
    {
      question: 'What tools do I need for miniature woodworking?',
      answer:
        'Start with a jeweler’s saw, micro chisels, fine files, accurate measuring tools, magnification, and a clean finishing setup. Add a miniature lathe and specialized carving tools as projects demand them.',
    },
    {
      question: 'What are the best tools for miniature crafting precision?',
      answer:
        'Precision comes from sharp micro chisels, fine saw blades (often 2/0), good magnification, and bright task lighting — not from gadget kits. Buy fewer tools of higher quality.',
    },
    {
      question: 'What jeweler’s saw blade size is best for 1:12 scale hardwoods?',
      answer:
        'Use a jeweler’s saw frame with at least a 3-inch throat depth and start with 2/0 blades for general miniature woodworking. Keep 1/0 blades for heavier cuts and 3/0 blades for fine curves.',
    },
    {
      question: 'What micro chisel sizes and files are most useful for miniature joinery?',
      answer:
        'Flat micro chisels from 1/32 inch to 1/4 inch wide handle mortises, joint fitting, and paring, paired with Swiss-made needle files in flat, round, half-round, triangular, square, and knife-edge profiles.',
    },
  ],
};

export function getBlogFaq(
  slug: string,
): Record<string, unknown> | null {
  const faqs = BLOG_FAQ[slug];
  if (!faqs?.length) return null;
  return faqPageNode(faqs);
}
