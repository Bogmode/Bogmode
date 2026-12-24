import React from "react";
import Markdoc from "@markdoc/markdoc";

const textOf = (n) =>
  n.type === "text" ? n.attributes?.content || "" : (n.children || []).map(textOf).join("");

// Drop unfinished "TODO" blocks, and any heading left with nothing under it.
function clean(node) {
  const kept = (node.children || []).filter((k) => !/^\s*TODO/i.test(textOf(k)));
  node.children = kept.filter((k, i) => {
    if (k.type !== "heading") return true;
    const next = kept[i + 1];
    return next && next.type !== "heading";
  });
  return node;
}

// ![alt](src "caption") → framed image. Spans, because Markdown puts images inside a <p>.
function RichImage({ src, alt, title }) {
  return (
    <span className="rich-fig">
      <img src={src} alt={alt || ""} loading="lazy" decoding="async" />
      {title && <span className="rich-cap">{title}</span>}
    </span>
  );
}

const config = {
  nodes: { image: { render: "RichImage", attributes: { src: { type: String, required: true }, alt: { type: String }, title: { type: String } } } },
};

export default function RichText({ node }) {
  if (!node) return null;
  const tree = Markdoc.transform(clean(node), config);
  return <div className="rich">{Markdoc.renderers.react(tree, React, { components: { RichImage } })}</div>;
}
