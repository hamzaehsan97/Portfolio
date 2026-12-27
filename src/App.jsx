import Delegation, { article, articlePath } from "./Delegation.jsx";
import { BinaryShape } from "./BinaryShape.jsx";
import { Story, Flow, Incident, Globe } from "./Scenes.jsx";

export const routeMetadata = {
  "/": {
    title: "Hamza Ehsan — Software Engineer",
    description:
      "Hamza Ehsan is a Seattle-based software engineer building distributed systems, cloud infrastructure, and AI platforms.",
  },
  "/career/": {
    title: "Career — Hamza Ehsan",
    description:
      "Hamza Ehsan's software engineering experience across AWS, NinjaTrader, and Weidert Group.",
  },
  "/work/": {
    title: "Selected Work — Hamza Ehsan",
    description:
      "Selected software, AI, distributed systems, computer vision, and product projects by Hamza Ehsan.",
  },
  "/work/stackpilot/": {
    title: "StackPilot — Hamza Ehsan",
    description:
      "StackPilot is an AI-powered on-call copilot that investigates alerts and proposes fixes.",
  },
  [articlePath]: article,
  "/writing/": {
    title: "Writing — Hamza Ehsan",
    description: "Essays and product writing by Hamza Ehsan about software and incident response.",
  },
  "/about/": {
    title: "About — Hamza Ehsan",
    description:
      "About Hamza Ehsan, a Seattle software engineer and Lawrence University computer science and philosophy graduate.",
  },
  "/resume/": {
    title: "Résumé — Hamza Ehsan",
    description:
      "Résumé for Hamza Ehsan, a software engineer specializing in distributed systems and AI platforms.",
  },
};

export const routes = Object.keys(routeMetadata);

function normalizePath(pathname) {
  const withoutLegacyBase = (pathname || "/").replace(/^\/Portfolio(?=\/|$)/, "");
  if (withoutLegacyBase === "") return "/";
  return withoutLegacyBase.endsWith("/") ? withoutLegacyBase : `${withoutLegacyBase}/`;
}

const baseUrl = import.meta.env.BASE_URL;

function internalHref(path) {
  return baseUrl + path.replace(/^\/+/, "");
}

const navigation = [
  ["Work", "/work/"], ["Career", "/career/"], ["Writing", "/writing/"],
  ["About", "/about/"], ["Résumé", "/resume/"],
];

const roles = [
  {
    company: "Amazon Web Services", title: "Software Development Engineer II",
    date: "Joined August 2022",
    detail: "I worked on the integration between Amazon Connect contact flows and Amazon Lex bots. I also tested how services behave when a region fails and evaluated answers from language models.",
  },
  {
    company: "NinjaTrader", title: "Software Engineer", date: "February – August 2022",
    detail: "When NinjaTrader acquired Tradovate, I helped bring the two companies’ onboarding and reporting systems together while customers continued to trade.",
  },
  {
    company: "Weidert Group", title: "Software Engineer", date: "August 2020 – February 2022",
    detail: "I built web apps and analytics tools. One small project I liked was a Flask service that stripped unnecessary bytes from CSS before a visitor’s browser downloaded it.",
  },
];

const evRepo = "https://github.com/hamzaehsan97/MakeHarvard2019-Ev2Ev";
const submission = "https://devpost.com/software/makeharvard2019-ev2ev";

const projects = [
  ["StackPilot", "An AI debugging tool I helped build. It traces production errors from logs to source code and drafts a pull request.", internalHref("/work/stackpilot/")],
  ["EV2EV", "We used Swift and a map of nearby drivers to explore a roadside rescue idea. Could one EV give another a charge?", evRepo],
  ["Texties", "Text a number to save a note. Twilio forwards the message to a Flask app, which writes it to PostgreSQL.", "https://texties.netlify.app/"],
  ["DroneSeek", "I used OpenCV to look for faces in the video feed from a Tello drone.", "https://github.com/hamzaehsan97/AI_Rescue_Drone"],
  ["FlashPass", "A Flutter experiment in automatic check-in. The app uses the driver’s location to tell when they’ve arrived at the car wash.", "https://github.com/hamzaehsan97/car_wash"],
  ["Virus Growth Patterns", "I used R to compare international travel patterns with the early spread of COVID-19.", "https://github.com/hamzaehsan97/VirusGrowthPatterns"],
];

function Header({ pathname }) {
  return (
    <header className="site-header">
      <a className="signature" href={internalHref("/")} aria-label="Hamza Ehsan, home">Hamza Ehsan</a>
      <nav aria-label="Primary navigation">
        {navigation.map(([label, path]) => (
          <a key={path} href={internalHref(path)} aria-current={pathname === path ? "page" : undefined}>{label}</a>
        ))}
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer>
      <a href="mailto:hamza-ehsan@outlook.com">hamza-ehsan@outlook.com</a>
      <div>
        <a href="https://github.com/hamzaehsan97">GitHub</a>
        <a href="https://www.linkedin.com/in/ehsan-hamza/">LinkedIn</a>
        <a href="https://medium.com/@hamzaehsan75">Medium</a>
      </div>
    </footer>
  );
}

// Cambridge-area sample pins from the iOS prototype. The fourth fixture is outside the map.
const localPins = [
  { name: "You", lat: 42.380098, lon: -71.116629 },
  { name: "Bob", lat: 42.3825765, lon: -71.11496 },
  { name: "Bobby", lat: 42.387885, lon: -71.126026 },
  { name: "not bob", lat: 42.380761, lon: -71.113345 },
];

function PrototypeFigure() {
  return (
    <figure className="prototype">
      <div className="map" role="img" aria-label="Plot of the EV2EV prototype’s Cambridge test data. Bobby is northwest of the driver. Bob and not bob are to the east.">
        <span className="map-place">Cambridge, MA</span>
        <span className="north">↑ N</span>
        {localPins.map(({ name, lat, lon }) => (
          <span className="pin" data-driver={name === "You" || undefined} key={name}
            style={{ left: ((lon + 71.131) / 0.024 * 100) + "%", bottom: ((lat - 42.377) / 0.014 * 100) + "%" }}>
            <span>{name}</span>
          </span>
        ))}
      </div>
      <figcaption>Yes, “not bob” really is in our <a href={evRepo + "/blob/master/Ev2Ev/carStats.json"}>original test data</a>.</figcaption>
    </figure>
  );
}

const articleDate = new Date(article.date).toLocaleDateString("en-US", {
  month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
});

function LatestWriting() {
  return (
    <section className="latest-writing" aria-labelledby="latest-writing">
      <header>
        <h2 id="latest-writing">Latest writing</h2>
        <a href={internalHref("/writing/")}>All writing <span aria-hidden="true">→</span></a>
      </header>
      <article>
        <a className="essay-preview" href={internalHref(articlePath)} aria-labelledby="latest-title">
          <img
            src={internalHref("/images/code-handoff.jpg")}
            alt="A strip of code unrolls from a laptop and folds into a paper airplane."
            width="1200" height="800" loading="lazy" decoding="async"
          />
          <div>
            <time className="dateline" dateTime={article.date}>{articleDate}</time>
            <h3 id="latest-title">{article.title}</h3>
            <p>I asked Claude Code to hand off five TypeScript tasks to Qwen on my MacBook Pro. Even when Qwen got the code right, I spent more on Claude.</p>
            <span className="essay-link" aria-hidden="true">Read the article →</span>
          </div>
        </a>
      </article>
    </section>
  );
}

function HomePage() {
  return (
    <Story>
      <header className="intro">
        <div className="intro-copy">
        <h1>Salam, I’m Hamza.</h1>
        <p>I’m a software engineer based in Seattle. At AWS, I worked on how Amazon Connect routes calls.</p>
        <p>On call, I kept asking myself, <em>“Which line of code just paged me?”</em> That’s why I helped build StackPilot.</p>
        <a href="#work">Explore my work <span aria-hidden="true">↓</span></a>
        </div>
        <BinaryShape />
      </header>

      <LatestWriting />

      <section className="scene" id="work">
        <div>
          <p className="dateline">Amazon Web Services</p>
          <h2>“I need to change my flight.”</h2>
          <p>Say that to a phone bot and you’ve given it a job. Now the software has to figure out what to do next.</p>
          <p>I helped integrate Amazon Lex with Amazon Connect. Lex identifies the caller’s intent, and a contact flow uses it to decide whether to ask another question, run a task or connect the caller to an agent.</p>
          <a href={internalHref("/career/")}>Career history →</a>
          <ul className="history">{roles.map(role => <li key={role.company}>{role.company}<small>{role.title}</small></li>)}</ul>
        </div>
        <Flow />
      </section>

      <section className="scene">
        <div>
          <p className="dateline">StackPilot</p>
          <h2>Checkout is failing. Now what?</h2>
          <p>The alert says checkout errors are up. The log says a field is missing. I want to know where the code assumed it would always be there.</p>
          <p>We built StackPilot to follow those clues into the codebase and draft a pull request an engineer can review.</p>
          <a href={internalHref("/work/stackpilot/")}>Walk through the investigation →</a>
        </div>
        <Incident />
      </section>

      <section className="scene projects">
        <div>
          <p className="dateline">EV2EV · MakeHarvard 2019</p>
          <h2>Could another car give yours a charge?</h2>
          <p>At MakeHarvard, we built a Swift app that mapped nearby drivers who might be able to share a charge. The part that tripped us up? Getting our Arduino’s Wi-Fi shield onto the event network.</p>
          <p>EV2EV won the MassCEC Clean Transportation Challenge.</p>
          <a href={submission}>Read the hackathon write-up →</a>
        </div>
        <PrototypeFigure />
        <div className="more">
          {projects.slice(2,4).map(([name,detail,url]) => <a key={name} href={url}>{name} →<small>{detail}</small></a>)}
          <a href={internalHref("/work/")}>All projects →</a>
        </div>
      </section>

      <section className="scene journey">
        <div>
          <h2>From Lahore to Seattle.</h2>
          <p>I grew up in Lahore and moved to Wisconsin to study computer science and philosophy. I still use both when I’m debugging. What do I know, and what am I assuming?</p>
          <a href={internalHref("/about/")}>More about me →</a>
          <h3>More writing</h3>
          <WritingLinks includeLatest={false} />
        </div>
        <Globe />
      </section>
      <section className="contact">
        <h2>Let’s talk.</h2>
        <p>Building a developer tool or chasing a bug you can’t quite explain? I’d love to hear about it. <a href="mailto:hamza-ehsan@outlook.com">Email me</a>.</p>
        <a href={internalHref("/resume/")}>View my résumé →</a>
      </section>
    </Story>
  );
}

function WorkPage() {
  return (
    <>
      <h1>Projects</h1>
      <p className="lead">A few things I’ve built with teammates and on my own, from hackathon prototypes to tools for engineers on call.</p>
      <dl className="index-list">
        {projects.map(([name, detail, url]) => (
          <div key={name}><dt><a href={url}>{name}</a></dt><dd>{detail}</dd></div>
        ))}
      </dl>
    </>
  );
}

function CareerHistory() {
  return roles.map(({ company, date, title, detail }) => (
    <article className="role" key={company}>
      <div><p className="dateline">{date}</p><h2>{company}</h2><p className="role-title">{title}</p></div>
      <p>{detail}</p>
    </article>
  ));
}

function CareerPage() {
  return <><h1>Career</h1><p className="lead">I started out making websites load faster. At AWS, I got interested in what happens when one service slows down and others are waiting on it.</p><CareerHistory /><a href={internalHref("/resume/")}>My résumé</a></>;
}

function StackPilotPage() {
  return (
    <article className="prose">
      <a href={internalHref("/work/")}>All projects</a>
      <h1>StackPilot</h1>
      <p className="lead">When I’m debugging a production incident, I usually have a dashboard, a log viewer and a code editor open. I wanted a way to follow the same error across all three.</p>
      <p>I helped build StackPilot to gather evidence from monitoring tools, find the relevant code and propose a fix. Here’s a simplified example of what I’d look for during review.</p>
      <Incident />
      <h2>Would I merge this?</h2>
      <p>I’d start by checking whether the shipping service actually requires a region for this address. If it’s optional, adding a validation check could still block a perfectly valid order.</p>
      <p>That’s why I like the pull request as the handoff. I can check the assumptions, ask for a regression test and review the change before it ships.</p>
      <h2>StackPilot in use</h2>
      <p>Our project summary lists 100+ engineers, 1,000+ bugs fixed and an average resolution time of 15 minutes.</p>
      <p><a href="https://www.stack-pilot.com/">StackPilot website</a> · <a href="https://www.stack-pilot.com/blog">Engineering blog</a></p>
    </article>
  );
}

function WritingLinks({ includeLatest = true }) {
  return (
    <dl className="index-list">
        {includeLatest && <div className="latest-essay">
          <dt><time dateTime={article.date}>{articleDate}</time><a href={internalHref(articlePath)}>{article.title}</a></dt>
          <dd>When Qwen got the code right, why did I spend more on Claude?</dd>
        </div>}
        <div><dt><a href="https://medium.com/@hamzaehsan75">My Medium archive</a></dt><dd>Notes on software and how I learn new things.</dd></div>
        <div><dt><a href="https://www.stack-pilot.com/blog">StackPilot blog</a></dt><dd>Our team’s writing on debugging production incidents and dealing with technical debt.</dd></div>
      </dl>
  );
}

function WritingPage() {
  return <><h1>Writing</h1><p className="lead">I write to figure out what I’ve learned. Here’s my latest experiment, alongside older essays and the StackPilot engineering blog.</p><WritingLinks /></>;
}

function AboutPage() {
  return (
    <article className="prose">
      <h1>About me</h1>
      <p className="lead">I grew up in Lahore, Pakistan. In 2016, I moved to the U.S. for college and ended up in Appleton, Wisconsin, studying computer science and philosophy at Lawrence University. I graduated in 2020, lived in Chicago and eventually made my way to Seattle.</p>
      <Globe />
      <p>I like questions that sound simple until you try to write the code. How close does a driver have to be before you check them in? What would convince you that an AI assistant found the right bug?</p>
      <p>A previous version of this site had a feed of my bike rides and a little bookshelf. I still ride, cook and read. Two books from that shelf were <cite>Soonish</cite> and <cite>The Lean Startup</cite>.</p>
      <p><a href={internalHref("/work/")}>Things I’ve built</a></p>
    </article>
  );
}

function ResumePage() {
  return (
    <>
      <h1>Résumé</h1>
      <p className="lead">Hamza Ehsan · Software engineer in Seattle</p>
      <p>I work on distributed systems, conversational AI and tools for debugging production software.</p>
      <div className="resume-links">
        <a href={internalHref("/resume.pdf")}>View PDF</a>
        <a href={internalHref("/resume.pdf")} download="Hamza_Ehsan_SWE_Resume.pdf">Download résumé</a>
      </div>
      <CareerHistory />
      <h2>Tools I’ve worked with</h2>
      <p>I write Java, Python, TypeScript, JavaScript and SQL. On AWS, I’ve worked with Lambda, ECS on Fargate and DynamoDB. My AI work has included Amazon Bedrock, AgentCore and the Model Context Protocol.</p>
    </>
  );
}

function NotFoundPage() {
  return <><h1>Page not found</h1><p><a href={internalHref("/")}>Back to the homepage</a></p></>;
}

const pageComponents = {
  "/": HomePage,
  "/career/": CareerPage,
  "/work/": WorkPage,
  "/work/stackpilot/": StackPilotPage,
  [articlePath]: Delegation,
  "/writing/": WritingPage,
  "/about/": AboutPage,
  "/resume/": ResumePage,
};

export default function App({ pathname }) {
  const currentPath = normalizePath(pathname ?? (typeof window !== "undefined" ? window.location.pathname : "/"));
  const Page = pageComponents[currentPath] || NotFoundPage;
  return (
    <div className={Page === HomePage ? "site-shell home" : "site-shell"}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header pathname={currentPath} />
      <main id="main-content"><Page /></main>
      <Footer />
    </div>
  );
}
