"use client";
import { useEffect, useState, useRef } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { projects } from "../_data/site-data";
import { ProjectCard } from "./ProjectCard";
const current = projects.filter((p) => !p.archived);
function Shelf({ name, items }) {
  const rail = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  useEffect(() => {
    const el = rail.current;
    function measure() {
      setEdges({
        left: el.scrollLeft > 2,
        right: el.scrollLeft + el.clientWidth < el.scrollWidth - 2,
      });
    }
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      resize.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, []);
  function step(direction) {
    const el = rail.current;
    const distance =
      el.children[1]?.offsetLeft - el.children[0].offsetLeft || el.clientWidth;
    el.scrollBy({
      left: direction * distance,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section className="shelf">
      <div className="shelf-title">
        <h2>{name}</h2>
        {(edges.left || edges.right) && (
          <div>
            <button
              disabled={!edges.left}
              aria-label={name + "向左滚动"}
              onClick={() => step(-1)}
            >
              <CaretLeft weight="bold" />
            </button>
            <button
              disabled={!edges.right}
              aria-label={name + "向右滚动"}
              onClick={() => step(1)}
            >
              <CaretRight weight="bold" />
            </button>
          </div>
        )}
      </div>
      <div
        ref={rail}
        className="rail"
        data-left={edges.left}
        data-right={edges.right}
      >
        {items.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>
    </section>
  );
}
export function Explore() {
  return (
    <>
      <Shelf name="实用工具" items={current.filter((p) => p.featured)} />
      <Shelf name="学习实验" items={current.filter((p) => !p.featured)} />
    </>
  );
}
