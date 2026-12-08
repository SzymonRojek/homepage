import { useEffect, type RefObject } from "react";

// The track's state for one frame: how far along it the dot is, from 0 to
// 1, which stages' points it has reached, and where the line runs (from the
// first card's middle to the last one's).
interface TrackState {
  progress: number;
  reached: boolean[];
  railTop: number;
  railLength: number;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

// Worked out from the layout alone, so the tests can feed it numbers. The
// column of cards can be taller than the window, so the dot follows the
// reading line, 60% down the window, from the first card's middle to the
// last one's. Measures are in pixels: the column's top against the window's
// top, and each card's middle against the column's top. (Until 2026-12-07
// a row of cards had its own track, crossed as the row's top rose from 92%
// of the window to 32% of it.)
export const trackState = ({
  windowHeight,
  top,
  middles,
}: {
  windowHeight: number;
  top: number;
  middles: number[];
}): TrackState => {
  const first = middles[0];
  const last = middles[middles.length - 1];
  const length = last - first;
  const progress =
    length > 0 ? clamp((windowHeight * 0.6 - top - first) / length) : 1;
  return {
    progress,
    reached: middles.map((middle) => first + progress * length >= middle - 0.5),
    railTop: first,
    railLength: length,
  };
};

// Moves the dot along the How I test track as the page scrolls (proposal 2
// of the user's list, 2026-12-02). It writes CSS properties and data
// attributes on the pipeline itself, never React state, so nothing
// re-renders and the build's copy, which shows the track full, is never
// redrawn: --track-p (0 to 1), the dot's way down in pixels (--dot-from: 0%
// and --dot-y, so no container units are needed: Safari before 16 has
// none), --rail-top and --rail-length; data-lit on each point
// ([data-step]). Each frame reads the layout once and writes once. The
// track is drawn beside the column alone (since 2026-12-07): nothing runs
// while the stages stand in a row, or until the browser has said whether
// they do, nor with reduced motion, and a frame does nothing while the line
// is hidden (forced colours): the track stays full, every point lit.
export const useStageTrack = (
  ref: RefObject<HTMLElement | null>,
  inARow: boolean | undefined,
) => {
  useEffect(() => {
    const pipeline = ref.current;
    if (
      !pipeline ||
      inARow !== false ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    ) {
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      // A line that isn't displayed has no offset parent.
      if (!pipeline.querySelector<HTMLElement>("[data-rail]")?.offsetParent) {
        return;
      }
      const box = pipeline.getBoundingClientRect();
      const stages = [
        ...pipeline.querySelectorAll<HTMLElement>("[data-stage]"),
      ];
      const middles = stages.map((stage) => {
        const rect = stage.getBoundingClientRect();
        return rect.top + rect.height / 2 - box.top;
      });
      const { progress, reached, railTop, railLength } = trackState({
        windowHeight: window.innerHeight,
        top: box.top,
        middles,
      });
      pipeline.style.setProperty("--track-p", progress.toFixed(4));
      pipeline.style.setProperty("--dot-from", "0%");
      pipeline.style.setProperty("--rail-top", `${railTop}px`);
      pipeline.style.setProperty("--rail-length", `${railLength}px`);
      pipeline.style.setProperty("--dot-y", `${progress * railLength}px`);
      for (const point of pipeline.querySelectorAll<HTMLElement>(
        "[data-step]",
      )) {
        point.dataset.lit = String(reached[Number(point.dataset.step)]);
      }
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // A stage opening or closing in a column moves the cards' middles.
    const resized =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(schedule);
    resized?.observe(pipeline);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resized?.disconnect();
      for (const property of [
        "--track-p",
        "--dot-from",
        "--dot-y",
        "--rail-top",
        "--rail-length",
      ]) {
        pipeline.style.removeProperty(property);
      }
      for (const point of pipeline.querySelectorAll<HTMLElement>(
        "[data-step]",
      )) {
        delete point.dataset.lit;
      }
    };
  }, [ref, inARow]);
};
