"use client";

const LINKS = [
  ["Studio", "https://www.jordanshaw.com/"],
  ["datanet.art", "https://datanet.art/"],
  ["DataNet org", "https://github.com/datanet-art"],
  ["Examples", "https://github.com/datanet-art/datanet-examples"],
  ["SDK", "https://github.com/datanet-art/datanet-js"],
];

export function Footer() {
  return <footer><span>Data moves better together.</span><nav>{LINKS.map(([label, href]) => <a key={href} href={href} target="_blank" rel="noreferrer">{label}</a>)}</nav></footer>;
}
