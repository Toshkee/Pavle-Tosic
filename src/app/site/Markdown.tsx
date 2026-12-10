import ReactMarkdown, { type Components } from "react-markdown";
import { EMAIL } from "../contact";
import { PROJECTS } from "../projects";
import { EDUCATION, EXPERIENCE, SOCIAL } from "./content";

/* The model's answer. The prompt asks for light Markdown only, and this
   enforces it: anything outside the list is unwrapped to plain text, raw
   HTML is never rendered, and react-markdown's default URL transform drops
   javascript: and other unsafe link targets. */
const ALLOWED = ["p", "strong", "em", "ul", "ol", "li", "a", "code", "br"];

/* Where an answer may link: this site, and the places the facts name. The
   model only knows those links, so any other target means someone talked it
   into writing one (a shared /chat?q= link can carry such a question), and
   it is shown as plain text instead of a link on my domain. */
const SITE = "https://pavletosic.com";
const host = (url: string) => new URL(url).host;
// Mine alone: this site, each project's live site, my employer's and Vaky's.
const HOSTS = new Set([
  host(SITE),
  ...PROJECTS.flatMap(({ live }) => (live ? [host(live)] : [])),
  ...[...EXPERIENCE, ...EDUCATION].flatMap(({ link, points }) => [
    ...(link ? [host(link.href)] : []),
    ...points.flatMap((point) =>
      typeof point === "string" ? [] : [host(point.href)],
    ),
  ]),
]);
// On a host I share with everyone, only my own corner of it: the repos sit
// under the GitHub profile.
const PROFILES = [SOCIAL.github, SOCIAL.linkedin].map((url) =>
  url.replace(/\/$/, "").toLowerCase(),
);

function isMine(href: string): boolean {
  if (href === `mailto:${EMAIL}`) return true;
  // Read as the browser will read it, against this site for a path like
  // /work/ronin: "//other.site" is another site, "/Toshkee/../x" is "/x".
  let url: URL;
  try {
    url = new URL(href, SITE);
  } catch {
    return false;
  }
  const target = url.href.toLowerCase();
  return (
    url.protocol === "https:" &&
    (HOSTS.has(url.host) ||
      PROFILES.some((mine) => target === mine || target.startsWith(`${mine}/`)))
  );
}

const components: Components = {
  a: ({ href, children }) => {
    if (!href || !isMine(href)) return <>{children}</>;
    const external = href.startsWith("http");
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className="link-underline font-medium text-ink"
      >
        {children}
      </a>
    );
  },
};

export default function Markdown({ text }: { text: string }) {
  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-body sm:text-base [&_code]:rounded [&_code]:bg-surface [&_code]:px-1 [&_code]:text-[0.9em] [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:list-disc [&_ul]:pl-5">
      <ReactMarkdown
        allowedElements={ALLOWED}
        unwrapDisallowed
        components={components}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
