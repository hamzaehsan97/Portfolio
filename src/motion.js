import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function animate(root) {
  const context = gsap.context(() => {
    const scene = (selector, start = "top 90%", end = "center 55%") => gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: root.querySelector(selector), start, end, scrub: true, invalidateOnRefresh: true }
    });

    const canvas = root.querySelector(".binary canvas");
    scene(".intro", "top top", "bottom top")
      .to(".binary", { yPercent: 12, duration: 1, onUpdate() {
        canvas.dispatchEvent(new CustomEvent("turn", { detail: this.progress() }));
      }});
    scene(".flow")
      .from(".flow path", { strokeDasharray: "1 1", strokeDashoffset: 1, stagger: .2 })
      .from(".flow g:not(:first-child)", { opacity: .25, stagger: .2 }, 0);
    scene(".incident", "top 94%", "bottom 80%")
      .from(".incident li", { y: 14, opacity: .15, stagger: .24 });
    scene(".map").from(".pin", { scale: .15, stagger: .2 });
    scene(".globe", "top 95%", "center 65%")
      .from(".globe", { yPercent: 12, rotation: -9 })
      .from(".globe path", { strokeDasharray: "1 1", strokeDashoffset: 1 }, 0);
  }, root);
  return () => {
    context.revert();
    root.querySelector(".binary canvas")?.dispatchEvent(new CustomEvent("turn", { detail: 0 }));
  };
}
