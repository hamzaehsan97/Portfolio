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
    detail: "I worked on Amazon Connect contact flows, including the integration with Amazon Lex bots. My other work at Amazon included testing how services handle regional failures and evaluating answers from language models.",
  },
  {
    company: "NinjaTrader", title: "Software Engineer", date: "February – August 2022",
    detail: "During the Tradovate acquisition, I worked on merging onboarding and reporting systems while customers continued to trade.",
  },
  {
    company: "Weidert Group", title: "Software Engineer", date: "August 2020 – February 2022",
    detail: "I built web apps and analytics tools. One of the smaller projects was a Flask service that minified CSS so browsers had less to download on the first visit.",
  },
];

const evRepo = "https://github.com/hamzaehsan97/MakeHarvard2019-Ev2Ev";
const submission = "https://devpost.com/software/makeharvard2019-ev2ev";

const projects = [
  ["StackPilot", "On-call software that follows an alert from logs to code and drafts a pull request for review.", internalHref("/work/stackpilot/")],
  ["EV2EV", "An iPhone prototype for finding another electric car nearby when you need a charge.", evRepo],
  ["Texties", "A notes app you can write to by text message. Twilio receives the SMS and Flask stores the note in PostgreSQL.", "https://texties.netlify.app/"],
  ["DroneSeek", "A Tello drone that uses OpenCV to recognize faces.", "https://github.com/hamzaehsan97/AI_Rescue_Drone"],
  ["FlashPass", "A Flutter prototype that uses a driver’s location to check them in at a car wash.", "https://github.com/hamzaehsan97/car_wash"],
  ["Virus Growth Patterns", "An R project comparing early COVID-19 growth with international travel patterns.", "https://github.com/hamzaehsan97/VirusGrowthPatterns"],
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
      <figcaption>Sample cars from our <a href={evRepo + "/blob/master/Ev2Ev/carStats.json"}>original test data</a>.</figcaption>
    </figure>
  );
}

function HomePage() {
  return (
    <>
      <header className="intro">
        <h1>Salam, I’m Hamza.</h1>
        <p>I’m a software engineer in Seattle. At Amazon, I worked on the part of a contact center that decides what happens next when someone calls.</p>
        <p>I also helped build <a href={internalHref("/work/stackpilot/")}>StackPilot</a> to answer a question I know from on-call: where in the code did this alert come from?</p>
      </header>
      <article className="feature">
        <div>
          <p className="dateline">MakeHarvard · February 2019</p>
          <h2>Could another car give yours a charge?</h2>
          <p>At MakeHarvard, our team built EV2EV, an iPhone prototype for finding a nearby driver who could help. Our Swift app plotted cars on a map. One snag was the Arduino’s Wi-Fi shield, which couldn’t connect to the event network.</p>
          <p className="feature-note">Our project won the MassCEC Clean Transportation Challenge.</p>
          <a href={submission}>Read our hackathon write-up</a>
        </div>
        <PrototypeFigure />
      </article>
      <section className="home-links">
        <h2>More of my work</h2>
        <div><a href={internalHref("/work/")}>Project index</a><a href={internalHref("/career/")}>Career history</a><a href={internalHref("/resume/")}>Résumé</a></div>
      </section>
    </>
  );
}

function WorkPage() {
  return (
    <>
      <h1>Projects</h1>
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
  return <><h1>Career</h1><CareerHistory /><a href={internalHref("/resume/")}>My résumé</a></>;
}

function StackPilotPage() {
  return (
    <article className="prose">
      <a href={internalHref("/work/")}>All projects</a>
      <h1>StackPilot</h1>
      <p className="lead">A page comes in. You have a log entry, a dashboard, and a repository open. Which piece of code explains what you’re seeing?</p>
      <p>That’s the part of on-call we built StackPilot around. It gathers evidence from observability tools, follows it into the codebase, and drafts a proposed fix. The handoff is a pull request an engineer can review.</p>
      <h2>Project figures</h2>
      <p>The figures from our project summary were 100+ engineers, 1,000+ bugs fixed, and an average resolution time of 15 minutes.</p>
      <p><a href="https://www.stack-pilot.com/">StackPilot website</a> · <a href="https://www.stack-pilot.com/blog">Engineering blog</a></p>
    </article>
  );
}

function WritingPage() {
  return (
    <>
      <h1>Writing</h1>
      <dl className="index-list">
        <div><dt><a href="https://medium.com/@hamzaehsan75">My Medium archive</a></dt><dd>My occasional essays on software and learning.</dd></div>
        <div><dt><a href="https://www.stack-pilot.com/blog">StackPilot blog</a></dt><dd>Writing from the project about debugging, engineering debt, and what happens after an alert fires.</dd></div>
      </dl>
    </>
  );
}

function AboutPage() {
  return (
    <article className="prose">
      <h1>About me</h1>
      <p className="lead">I studied computer science and philosophy at Lawrence University in Appleton, Wisconsin. I graduated in 2020 and now live in the Seattle area.</p>
      <p>I cycle, cook, and read. An earlier version of this site had a feed of my bike rides and a little bookshelf. Two books on it were <cite>Soonish</cite> and <cite>The Lean Startup</cite>.</p>
      <p><a href={internalHref("/work/")}>Things I’ve built</a></p>
    </article>
  );
}

function ResumePage() {
  return (
    <>
      <h1>Résumé</h1>
      <p className="lead">Hamza Ehsan · Software engineer</p>
      <div className="resume-links">
        <a href={internalHref("/resume.pdf")}>View PDF</a>
        <a href={internalHref("/resume.pdf")} download="Hamza_Ehsan_SWE_Resume.pdf">Download résumé</a>
      </div>
      <CareerHistory />
      <h2>Tools I’ve worked with</h2>
      <p>Java, Python, TypeScript, JavaScript, SQL, AWS Lambda, ECS Fargate, Bedrock, AgentCore, and the Model Context Protocol.</p>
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
  "/writing/": WritingPage,
  "/about/": AboutPage,
  "/resume/": ResumePage,
};

export default function App({ pathname }) {
  const currentPath = normalizePath(pathname ?? (typeof window !== "undefined" ? window.location.pathname : "/"));
  const Page = pageComponents[currentPath] || NotFoundPage;
  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header pathname={currentPath} />
      <main id="main-content"><Page /></main>
      <Footer />
    </div>
  );
}
