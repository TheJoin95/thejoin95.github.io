// RFC 8288 links for the homepage. Only advertise resources this site serves.
export const homepageDiscoveryLinks = [
  '</.well-known/site-profile>; rel="describedby"; type="application/ld+json"',
  '</rss.xml>; rel="alternate"; type="application/rss+xml"',
  '</.well-known/search/docs>; rel="service-doc"; type="text/markdown"',
].join(", ");
