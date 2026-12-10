"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { technologyThemes } from "@/data/technology-themes";
import { labs } from "@/data/labs";
import { getExplorerHref } from "@/lib/explorer-link";
import { Arrow } from "./Arrow";
import { RoomName } from "./RoomName";

// One shared orbit gives every technology the same visual weight and breathing room.
const orbitTopics = technologyThemes.map((item, index) => {
  const angle = ((-90 + (360 * index) / technologyThemes.length) * Math.PI) / 180;
  const radius = 40;
  return {
    ...item,
    x: Number((50 + radius * Math.cos(angle)).toFixed(3)),
    y: Number((50 + radius * Math.sin(angle)).toFixed(3)),
  };
});

export function TechnologyOrbit() {
  const [selected, setSelected] = useState("iot");
  const panelId = useId();
  const stage = useRef<HTMLDivElement>(null);
  const theme = technologyThemes.find((item) => item.id === selected)!;
  const matchingLabs = theme.labs
    .map((id) => labs.find((lab) => lab.id === id))
    .filter((lab) => lab !== undefined);
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  useEffect(() => {
    const hero = stage.current?.closest<HTMLElement>(".home-hero-wrap");
    if (!hero) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let x = 0;
    let y = 0;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reducedMotion.matches) return;
      const bounds = hero.getBoundingClientRect();
      x = event.clientX - bounds.left;
      y = event.clientY - bounds.top;
      if (!frame)
        frame = requestAnimationFrame(() => {
          hero.style.setProperty("--hero-pointer-x", `${x}px`);
          hero.style.setProperty("--hero-pointer-y", `${y}px`);
          frame = 0;
        });
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      hero.style.removeProperty("--hero-pointer-x");
      hero.style.removeProperty("--hero-pointer-y");
    };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", reset);
    reducedMotion.addEventListener("change", reset);
    return () => {
      reset();
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      reducedMotion.removeEventListener("change", reset);
    };
  }, []);
  return (
    <div className="technology-intro">
      <div className="orbit-introduction">
        <p className="orbit-overline">12 HƯỚNG CÔNG NGHỆ</p>
        <p>Hội tụ tại Campus E</p>
      </div>
      <div
        className="technology-orbit"
        ref={stage}
        role="group"
        aria-label="Chọn hướng công nghệ để xem các lab tại Campus E"
      >
        <div className="orbit-ambient" aria-hidden="true" />
        <div className="intro-orbit intro-orbit-outer" aria-hidden="true">
          <i />
        </div>
        <div className="intro-orbit intro-orbit-middle" aria-hidden="true">
          <i />
        </div>
        <div className="intro-orbit intro-orbit-inner" aria-hidden="true" />
        <svg
          className="orbit-connections"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {orbitTopics.map((item) => (
            <path
              className={item.id === selected ? "is-selected" : undefined}
              d={`M50 50L${item.x} ${item.y}`}
              key={item.id}
            />
          ))}
        </svg>
        <Link href="/explore" className="orbit-campus" aria-label="Mở bản đồ Campus E">
          <Image
            src={base + "/tch-logo-lockup.png"}
            width={150}
            height={53}
            alt="Tech-Convergence Hub"
          />
          <span>CAMPUS E</span>
        </Link>
        {orbitTopics.map((item) => (
          <button
            key={item.id}
            className={`orbit-topic${item.primary ? " is-primary" : ""}${selected === item.id ? " is-selected" : ""}`}
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
            aria-pressed={selected === item.id}
            aria-controls={panelId}
            aria-label={`${item.code} ${item.name}`}
            onClick={() => setSelected(item.id)}
          >
            <span>{item.code.slice(0, 2)}</span>
            <strong>{item.name}</strong>
          </button>
        ))}
      </div>
      <div className="orbit-lab-panel" id={panelId}>
        <div className="orbit-lab-heading" aria-live="polite">
          <div>
            <span>
              {theme.name} · {matchingLabs.length} lab
            </span>
            <p>{theme.description}</p>
          </div>
          <Link
            href={"/labs?theme=" + theme.id + "#lab-directory"}
            aria-label={`Xem tất cả lab về ${theme.name}`}
          >
            <Arrow diagonal />
          </Link>
        </div>
        <ul key={selected}>
          {matchingLabs.slice(0, 2).map((lab) => (
            <li key={lab.id}>
              <Link href={"/labs/" + lab.id}>
                <strong><RoomName name={lab.name} /></strong>
                <span>
                  {lab.room} · {lab.floor === "0" ? "Tầng trệt" : "Tầng " + lab.floor}
                </span>
              </Link>
              <Link
                className="orbit-room-link"
                href={getExplorerHref(lab.room, lab.floor)}
                aria-label={`Tìm ${lab.room} trên bản đồ`}
              >
                <Arrow diagonal />
              </Link>
            </li>
          ))}
        </ul>
        {matchingLabs.length > 2 && (
          <Link className="orbit-more" href={"/labs?theme=" + theme.id + "#lab-directory"}>
            Xem đủ {matchingLabs.length} lab thuộc hướng này <Arrow />
          </Link>
        )}
      </div>
    </div>
  );
}
