"use client";
import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";
import GoldenParticles from "./GoldenParticles";
import RoyalHeroSlide, { type Slide } from "./RoyalHeroSlide";

/**
 * The slides of the hero, side by side. They move from right to left and start again without a jump. The gold bar of the
 * current slide is the clock: when it is full the next slide comes. So whatever stops the bar also stops the slides:
 * the button, a pointer over them, the focus of the keyboard, a hidden tab, or a device asked for less movement.
 */
export default function RoyalHeroCarousel({ slides, main }: { slides: Slide[]; main?: boolean }) {
  const many = slides.length > 1,
    [view, embla] = useEmblaCarousel({ active: many, loop: true, duration: 55 }),
    [now, setNow] = useState(0),
    [stopped, setStopped] = useState(false),
    [over, setOver] = useState(false),
    [inside, setInside] = useState(false),
    still = stopped || over || inside;
  useEffect(() => {
    if (!embla) return;
    const root = embla.rootNode(),
      chosen = () => setNow(embla.selectedScrollSnap()),
      // The picture moves a little slower than its slide, which gives the depth.
      shift = () => {
        const { left, width } = root.getBoundingClientRect(),
          places = embla.slideNodes().map((n) => (n.getBoundingClientRect().left - left) / (width || 1));
        embla
          .slideNodes()
          .forEach((n, i) => n.style.setProperty("--shift", String(Math.max(-1, Math.min(1, places[i]!)))));
      };
    embla.on("select", chosen).on("reInit", chosen).on("scroll", shift).on("reInit", shift);
    return () => void embla.off("select", chosen).off("reInit", chosen).off("scroll", shift).off("reInit", shift);
  }, [embla]);
  const quick = () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    go = (to: "next" | "back" | number) =>
      to === "next"
        ? embla?.scrollNext(quick())
        : to === "back"
          ? embla?.scrollPrev(quick())
          : embla?.scrollTo(to, quick());
  if (!many)
    return (
      <section className="s-hero">
        <GoldenParticles />
        <div className={`s-slide on ${slides[0]!.picture?.wide ? "wide" : ""} ${slides[0]!.picture ? "" : "bare"}`}>
          <RoyalHeroSlide s={slides[0]!} main={main} first />
        </div>
      </section>
    );
  return (
    <section
      className={`s-hero ${still ? "still" : ""}`}
      aria-roledescription="carousel"
      aria-label="Our collections"
      onPointerEnter={(e) => e.pointerType === "mouse" && setOver(true)}
      onPointerLeave={() => setOver(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setInside(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setInside(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go("next");
        if (e.key === "ArrowLeft") go("back");
      }}
    >
      <GoldenParticles />
      <div className="s-view" ref={view}>
        <div className="s-track" aria-live={still ? "polite" : "off"}>
          {slides.map((s, i) => (
            <div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}: ${s.eyebrow || s.title}`}
              inert={i !== now}
              className={`s-slide ${i === now ? "on" : ""} ${s.picture?.wide ? "wide" : ""} ${s.picture ? "" : "bare"}`}
            >
              <RoyalHeroSlide s={s} main={main && !i} first={!i} />
            </div>
          ))}
        </div>
      </div>
      <div className="s-steer">
        <button type="button" aria-label="Previous slide" onClick={() => go("back")}>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M15 5 8 12l7 7" />
          </svg>
        </button>
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className="s-dot"
            aria-label={`Slide ${i + 1}: ${s.eyebrow || s.title}`}
            aria-current={i === now || undefined}
            onClick={() => go(i)}
          >
            <span>{i === now && <i onAnimationEnd={() => go("next")} />}</span>
          </button>
        ))}
        <button type="button" aria-label="Next slide" onClick={() => go("next")}>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="m9 5 7 7-7 7" />
          </svg>
        </button>
        <button
          type="button"
          className="s-stop"
          aria-label={stopped ? "Play the slides" : "Pause the slides"}
          onClick={() => {
            setStopped(!stopped);
            // Who presses play wants to see them move, also with the focus still on the button.
            if (stopped) {
              setInside(false);
              setOver(false);
            }
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d={stopped ? "M8 5v14l11-7z" : "M8 5v14M16 5v14"} />
          </svg>
        </button>
      </div>
    </section>
  );
}
