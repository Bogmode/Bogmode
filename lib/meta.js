// One place for page metadata, so the title, share card and canonical address never drift apart.
const SITE = "БОГMODE";
export const SHARE = { url: "/opengraph-image.png", width: 1200, height: 630, alt: "One person. A whole fleet. A flock of small white drones on a dark field." };

export function pageMeta({ title, description, path, image = SHARE, type = "website", ...rest }) {
  const full = `${title} · ${SITE}`;
  return {
    title: full,
    description,
    alternates: { canonical: path },
    openGraph: { type, siteName: SITE, locale: "en_CA", url: path, title: full, description, images: [image], ...rest },
    twitter: { card: "summary_large_image", title: full, description, images: [image] },
  };
}

export const share = (name, alt) => ({ url: `/images/share/${name}.jpg`, width: 1200, height: 630, alt });
