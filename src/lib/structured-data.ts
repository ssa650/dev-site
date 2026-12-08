import { canonicalUrl, pages, SITE_NAME } from './seo';
import { personalProfiles } from './profiles';

const homeUrl = canonicalUrl('/');
const profileUrl = canonicalUrl('/about-me');
const personId = { '@id': `${homeUrl}#person` };
const websiteId = { '@id': `${homeUrl}#website` };
const vloomId = { '@id': `${homeUrl}#vloom` };
const sfuId = { '@id': `${homeUrl}#sfu` };

const person = {
  '@type': 'Person',
  ...personId,
  name: SITE_NAME,
  url: homeUrl,
};

export const homepageStructuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      ...websiteId,
      name: SITE_NAME,
      url: homeUrl,
      inLanguage: 'en-CA',
      publisher: personId,
    },
    {
      '@type': 'WebPage',
      '@id': `${homeUrl}#webpage`,
      url: homeUrl,
      name: pages['/'].title,
      description: pages['/'].description,
      inLanguage: 'en-CA',
      isPartOf: websiteId,
      mainEntity: personId,
    },
    person,
  ],
};

export const profileStructuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfilePage',
      '@id': `${profileUrl}#webpage`,
      url: profileUrl,
      name: pages['/about-me'].title,
      description: pages['/about-me'].description,
      inLanguage: 'en-CA',
      isPartOf: websiteId,
      mainEntity: {
        ...person,
        givenName: 'Shayan',
        familyName: 'Sharvini',
        description: pages['/about-me'].description,
        jobTitle: ['Software Developer', 'Vloom Co-Founder'],
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Vancouver',
          addressRegion: 'British Columbia',
          addressCountry: 'CA',
        },
        sameAs: [
          personalProfiles.github,
          personalProfiles.linkedin,
          personalProfiles.x,
          personalProfiles.devpost,
          personalProfiles.crunchbase,
          personalProfiles.vloomTeam,
        ],
        worksFor: vloomId,
        affiliation: sfuId,
        knowsAbout: [
          'Artificial intelligence',
          'Machine learning',
          'Software engineering',
          'Open-source software',
          'Entrepreneurship',
        ],
      },
    },
    {
      '@type': 'Organization',
      ...vloomId,
      name: 'Vloom',
      url: 'https://vloom.ai/',
      founder: personId,
    },
    {
      '@type': 'CollegeOrUniversity',
      ...sfuId,
      name: 'Simon Fraser University',
      url: 'https://www.sfu.ca/',
    },
  ],
};
