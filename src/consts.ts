export const SITE_TITLE = 'Martin';
export const SITE_DESCRIPTION = 'Up in the air';

// Licence for the posts (text, own figures, data). Third-party material keeps its own terms.
export const LICENSE = {
  name: 'CC BY-NC-SA 4.0',
  url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
} as const;
export const FIRST_YEAR = 2021;

export const NAV = [
  { href: '/', label: 'Posts', icon: 'posts' },
  { href: '/archives/', label: 'Archives', icon: 'archives' },
  { href: '/tags/', label: 'Tags', icon: 'tags' },
  { href: '/post/about/', label: 'About', icon: 'about' },
] as const;
