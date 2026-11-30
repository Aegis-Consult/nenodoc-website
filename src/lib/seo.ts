export const SITE_URL = "https://nenodoc.com";
export const SITE_NAME = "Nenodoc";
export const pageUrl = (path: string) => `${SITE_URL}${path}`;
export const ogUrl = (path: string) => ({ property: "og:url", content: pageUrl(path) });
export const canonicalLink = (path: string) => ({ rel: "canonical", href: pageUrl(path) });
export const OG_IMAGE = pageUrl("/og-image.png");
/** Organization + WebSite structured data: gives search engines the site name, logo and parent company. */
export const siteJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: pageUrl("/"),
      logo: pageUrl("/favicon-192.png"),
      description: "Sovereign document intelligence for institutions.",
      email: "demo@nenodoc.com",
      parentOrganization: {
        "@type": "Organization",
        name: "Aegis Consult Ltd",
        address: { "@type": "PostalAddress", addressLocality: "Kigali", addressCountry: "RW" },
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: pageUrl("/"),
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
});
