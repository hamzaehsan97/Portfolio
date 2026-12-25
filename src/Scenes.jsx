import { useEffect, useRef } from "react";

const base = import.meta.env.BASE_URL;

export function Story({ children }) {
  const root = useRef(null);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let cleanup;
    let cancelled = false;
    async function update() {
      cleanup?.();
      cleanup = undefined;
      if (!query.matches) return;
      const { animate } = await import("./motion.js");
      if (!cancelled && query.matches && !cleanup) cleanup = animate(root.current);
    }
    update();
    query.addEventListener("change", update);
    return () => {
      cancelled = true;
      query.removeEventListener("change", update);
      cleanup?.();
    };
  }, []);
  return <div className="story" ref={root}>
    {children}
  </div>;
}

export function Flow() {
  return <svg className="flow" viewBox="0 0 430 310" role="img" aria-label="A caller asks a bot for help. The flow can answer or connect an agent.">
    <g fill="none" stroke="#58748b" strokeWidth="2">
      <path pathLength="1" d="M80 155H190"/>
      <path pathLength="1" d="M190 155C280 155 245 65 350 65"/>
      <path pathLength="1" d="M190 155C280 155 245 245 350 245"/>
    </g>
    {[[65,155,"Caller"],[190,155,"Lex bot"],[350,65,"Answer"],[350,245,"Agent"]].map(([x,y,label]) =>
      <g key={label} transform={`translate(${x} ${y})`}>
        <circle r="55" fill="none" stroke="#fff" strokeOpacity=".65"/>
        <circle r="46" fill={label === "Lex bot" ? "#293947" : "#fffaf2"}/>
        <text textAnchor="middle" y="6" fill={label === "Lex bot" ? "white" : "#293947"}>{label}</text>
      </g>)}
  </svg>;
}

export function Incident() {
  return <figure className="incident">
    <figcaption>StackPilot <span>Example investigation</span></figcaption>
    <ol>
      <li>Alert <strong>Checkout errors rising</strong></li>
      <li>Log <code>TypeError · region is null</code></li>
      <li>Source <code>shipping.ts · line 42</code></li>
      <li>Cause <strong>Missing address region</strong></li>
      <li>Draft fix <strong>Validate before lookup</strong></li>
    </ol>
  </figure>;
}

export function Globe() {
  return <svg className="globe" viewBox="0 0 600 600" role="img" aria-label="My route from Lahore to Appleton, Chicago and Seattle">
    <image href={base + "earth.svg"} width="600" height="600"/>
    <path d="M536.5 148.5Q444 146 133.2 328.5L128.5 339.3Q103 259 99.8 218.2" pathLength="1" fill="none" stroke="#955327" strokeWidth="3"/>
    {[[536,149,"Lahore",-83,-12],[133,328,"Appleton",14,-6],[128,339,"Chicago",14,24],[100,218,"Seattle",12,-10]].map(([x,y,name,dx,dy]) =>
      <g key={name}>
        <circle cx={x} cy={y} r="5" fill="#955327"/>
        <text x={x+dx} y={y+dy} fontSize="21" fill="#29333c">{name}</text>
      </g>)}
  </svg>;
}
