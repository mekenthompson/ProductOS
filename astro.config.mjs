// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import sitemap from '@astrojs/sitemap';
import starlightLinksValidator from 'starlight-links-validator';
import remarkProductosDocs from './src/plugins/remark-productos-docs.mjs';
import { repository, site, base, baseNoSlash } from './src/site-config.mjs';

// Prefix the active base onto every redirect destination (sources get the
// base from Astro itself).
function withBase(redirects) {
  return Object.fromEntries(Object.entries(redirects).map(([from, to]) => [from, baseNoSlash + to]));
}

export default defineConfig({
  site,
  base,
  prefetch: true,
  markdown: {
    processor: unified({ remarkPlugins: [remarkProductosDocs] }),
  },
  // Old site slugs redirected to their new home. Astro prefixes `base` on
  // the SOURCE side only; destinations are written root-relative here and
  // get the active base prefixed below, so both hosting modes work.
  redirects: withBase({
    '/guides/product-specs/': '/guides/writing-an-rfc/',
    '/pm-playbook/headline-metric/': '/guides/headline-metric/',
    '/pm-playbook/domain-entry/': '/product-playbook/domain-expertise/',
    // pm-playbook/ renamed to product-playbook/ (the layer covers all four
    // product crafts, not just PM). One redirect per old page.
    '/pm-playbook/': '/product-playbook/',
    '/pm-playbook/product-playbook/': '/product-playbook/product-loop/',
    '/pm-playbook/product-handbook/': '/product-playbook/product-handbook/',
    '/pm-playbook/pm-handbook/': '/product-playbook/pm-handbook/',
    '/pm-playbook/working-together/': '/product-playbook/working-together/',
    '/pm-playbook/craft/': '/product-playbook/craft/',
    '/pm-playbook/domain-expertise/': '/product-playbook/domain-expertise/',
    '/pm-playbook/decision-framework/': '/product-playbook/decision-framework/',
    '/pm-playbook/delivery-standards/': '/product-playbook/delivery-standards/',
    '/pm-playbook/release-phases/': '/product-playbook/release-phases/',
    '/pm-playbook/discovery/': '/product-playbook/discovery/',
    '/pm-playbook/product-analytics/': '/product-playbook/product-analytics/',
    '/pm-playbook/product-marketing/': '/product-playbook/product-marketing/',
    '/pm-playbook/customer-feedback/': '/product-playbook/customer-feedback/',
    '/pm-playbook/rice/': '/product-playbook/rice/',
    '/pm-playbook/personas/': '/product-playbook/personas/',
    '/pm-playbook/tools-we-use/': '/product-playbook/tools-we-use/',
    '/pm-playbook/templates/customer-call/': '/product-playbook/templates/customer-call/',
    '/pm-playbook/templates/research/': '/product-playbook/templates/research/',
    '/pm-playbook/templates/ritual-review/': '/product-playbook/templates/ritual-review/',
    '/pm-playbook/templates/post-launch-review/': '/product-playbook/templates/post-launch-review/',
    '/examples/tempo-overview/': '/examples/tempo/strategy/',
    '/examples/tempo-strategy/': '/examples/tempo/strategy/plan/',
    '/examples/tempo-product-spec/': '/examples/tempo/product-spec/',
    '/examples/tempo-job-spec/': '/examples/tempo/job-spec/',
    '/examples/tempo-job-links/': '/examples/tempo/job-links/',
    '/examples/tempo-rfc/': '/examples/tempo/rfc/',
    '/examples/tempo-decision-2026-01/':
      '/examples/tempo/strategy/decisions/2026-01-15-initial-h1-strategy/',
    '/examples/tempo-decision-2026-04/':
      '/examples/tempo/strategy/decisions/2026-04-22-gridline-integration-move/',
  }),
  integrations: [
    sitemap(),
    starlight({
      title: 'ProductOS',
      description: 'ProductOS by Ken Thompson. Give your team and its agents a job they can test.',
      plugins: [
        starlightLinksValidator({
          errorOnRelativeLinks: false,
          errorOnInconsistentLocale: false,
        }),
      ],
      logo: {
        light: './public/img/wordmark-productos.svg',
        dark: './public/img/wordmark-productos-dark.svg',
        alt: 'ProductOS',
        replacesTitle: true,
      },
      favicon: '/favicon.svg',
      social: [{ icon: 'github', label: 'ProductOS on GitHub', href: `https://github.com/${repository}` }],
      lastUpdated: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      customCss: ['./src/styles/custom.css'],
      components: {
        Sidebar: './src/components/Sidebar.astro',
        MobileMenuToggle: './src/components/MobileMenuToggle.astro',
        Head: './src/components/Head.astro',
        Hero: './src/components/Hero.astro',
        MarkdownContent: './src/components/MarkdownContent.astro',
      },
      sidebar: [
        // Direct links stay visible above the expandable reference groups.
        { label: 'Home', link: '/' },
        { label: 'Start with one request', link: '/guides/try-it/' },
        { label: 'How it works & diagrams', link: '/guides/what-is-productos/' },
        { label: 'Choose a template', link: '/guides/templates/' },
        { label: 'Follow a worked example', link: '/examples/tempo/' },
        { label: 'Adopt ProductOS', link: '/guides/adopting/' },
        {
          label: 'Decide what to build',
          collapsed: true,
          items: [
            { label: 'Jobs to be Done', link: '/guides/jtbd-guide/' },
            { label: 'Connect customer evidence', link: '/guides/org-as-an-api/' },
            { label: 'Strategy as Code', link: '/guides/strategy-as-code/' },
            { label: 'Product vision', link: '/anchors/product-vision/' },
            { label: 'Product principles', link: '/anchors/product-principles/' },
            { label: 'Invariants', link: '/anchors/invariants/' },
          ],
        },
        {
          label: 'Build and release',
          collapsed: true,
          items: [
            { label: 'Working with agents', link: '/guides/agentic-delivery/' },
            { label: 'A change that failed review', link: '/guides/worked-example/' },
            { label: 'Writing an RFC', link: '/guides/writing-an-rfc/' },
            { label: 'How much should we write?', link: '/product-playbook/decision-framework/' },
            { label: 'Approvals', link: '/product-playbook/gates/' },
            { label: 'Release phases', link: '/product-playbook/release-phases/' },
          ],
        },
        {
          label: 'Check the result',
          collapsed: true,
          items: [
            { label: 'Measurement chain', link: '/anchors/measurement-chain/' },
            { label: 'Choose a signal', link: '/guides/headline-metric/' },
            { label: 'Product analytics', link: '/guides/product-analytics/' },
            { label: 'Positioning and messaging', link: '/guides/positioning-and-messaging/' },
          ],
        },
        {
          label: 'Templates',
          collapsed: true,
          items: [
            { label: 'Product Spec', link: '/templates/product-spec/' },
            { label: 'Job Spec', link: '/templates/job-spec/' },
            { label: 'Job Links', link: '/templates/job-links/' },
            { label: 'One-page brief', link: '/product-playbook/templates/lightweight-brief/' },
            { label: 'RFC', link: '/templates/rfc/' },
            { label: 'Strategy', link: '/templates/strategy/' },
            { label: 'Copy Kit', link: '/templates/copy-kit/' },
            { label: 'Decision Record', link: '/templates/decision-record/' },
            { label: 'Customer Call', link: '/product-playbook/templates/customer-call/' },
            { label: 'Research', link: '/product-playbook/templates/research/' },
            { label: 'Ritual Review', link: '/product-playbook/templates/ritual-review/' },
            { label: 'Release Record', link: '/product-playbook/templates/release-record/' },
            { label: 'Post-Launch Review', link: '/product-playbook/templates/post-launch-review/' },
          ],
        },
        {
          label: 'Tempo examples',
          collapsed: true,
          items: [
            { label: 'Company', link: '/examples/tempo/strategy/' },
            { label: 'Strategy', link: '/examples/tempo/strategy/plan/' },
            {
              label: 'First decision',
              link: '/examples/tempo/strategy/decisions/2026-01-15-initial-h1-strategy/',
            },
            {
              label: 'Revised decision',
              link: '/examples/tempo/strategy/decisions/2026-04-22-gridline-integration-move/',
            },
            ...['product-spec', 'job-spec', 'job-links', 'rfc', 'release-record'].map((id) => ({
              slug: 'examples/tempo/' + id,
            })),
          ],
        },
        {
          label: 'Product Playbook',
          collapsed: true,
          items: [
            { label: 'Overview', link: '/product-playbook/' },
            {
              label: 'Operating model',
              collapsed: true,
              items: [
                { label: 'The Product Loop (six phases)', link: '/product-playbook/product-loop/' },
                { label: 'Product Handbook', link: '/product-playbook/product-handbook/' },
                { label: 'Working Together', link: '/product-playbook/working-together/' },
              ],
            },
            {
              label: 'Craft & judgement',
              collapsed: true,
              items: [
                { label: 'Craft', link: '/product-playbook/craft/' },
                { label: 'Domain Expertise', link: '/product-playbook/domain-expertise/' },
              ],
            },
            {
              label: 'Disciplines',
              collapsed: true,
              items: [
                { label: 'Delivery Standards', link: '/product-playbook/delivery-standards/' },
                { label: 'Lifecycle', link: '/product-playbook/lifecycle/' },
                { label: 'Project Standards', link: '/product-playbook/project-standards/' },
                { label: 'Discovery', link: '/product-playbook/discovery/' },
                { label: 'Product Analytics', link: '/product-playbook/product-analytics/' },
                { label: 'Product Marketing', link: '/product-playbook/product-marketing/' },
                { label: 'Handling Product Feedback', link: '/product-playbook/customer-feedback/' },
                { label: 'RICE', link: '/product-playbook/rice/' },
                { label: 'Personas', link: '/product-playbook/personas/' },
                { label: 'Tools We Use', link: '/product-playbook/tools-we-use/' },
              ],
            },
          ],
        },
        {
          label: 'Agent skills and rules',
          collapsed: true,
          items: [
            {
              label: 'Skills',
              collapsed: true,
              items: [{ autogenerate: { directory: 'skills', collapsed: true } }],
            },
            { label: 'Operating contract (AGENTS.md)', link: '/agents/' },
          ],
        },
      ],
    }),
  ],
});
