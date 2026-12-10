"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { Arrow } from "./Arrow";
import { referenceImages } from "@/data/site-images";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const slides = [
  {
    src: "/images/convergence-hero.webp",
    alt: "Minh họa công nghệ hội tụ trong kiến trúc và đô thị",
    caption: "Công nghệ hội tụ",
    source: null,
  },
  { ...referenceImages.robotics, caption: "Công nghệ kết nối con người" },
  { ...referenceImages.immersive, caption: "Mở rộng trải nghiệm" },
  {
    src: "/images/references/architecture.webp",
    alt: "Kiến trúc đương đại với kết cấu mái trắng tại Singapore",
    caption: "Thiết kế cho tương lai",
    source:
      "https://unsplash.com/photos/modern-waterfront-building-with-unique-white-canopy-structure-C867lrgmzEA",
  },
];
const signals = [
  {
    title: "Robotics",
    cluster: "Robot và hệ thống tự hành",
    description: "Từ robot di động đến hệ thống tự hành.",
    x: 77,
    y: 58,
  },
  {
    title: "AI & Dữ liệu",
    cluster: "Đổi mới sáng tạo và thương mại hóa",
    description: "Kết nối trí tuệ nhân tạo với những bài toán thực tiễn.",
    x: 51,
    y: 39,
  },
  {
    title: "Đô thị",
    cluster: "Đô thị thông minh và hệ thống đô thị",
    description: "Khám phá đô thị thông minh và bản sao số.",
    x: 27,
    y: 67,
  },
];

export function InteractiveHero() {
  const [slide, setSlide] = useState(0);
  const [signal, setSignal] = useState<number | null>(null);
  const figure = useRef<HTMLElement>(null);
  const active = slides[slide];
  return (
    <figure
      className="hero-art interactive-hero"
      ref={figure}
      onPointerMove={(event) => {
        if (
          event.pointerType !== "mouse" ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        const bounds = event.currentTarget.getBoundingClientRect();
        figure.current?.style.setProperty(
          "--hero-x",
          `${((event.clientX - bounds.left) / bounds.width - 0.5) * 10}px`,
        );
        figure.current?.style.setProperty(
          "--hero-y",
          `${((event.clientY - bounds.top) / bounds.height - 0.5) * 10}px`,
        );
      }}
      onPointerLeave={() => {
        figure.current?.style.setProperty("--hero-x", "0px");
        figure.current?.style.setProperty("--hero-y", "0px");
      }}
    >
      <div className="hero-media-layer" key={slide}>
        <Image
          src={base + active.src}
          width={1536}
          height={1024}
          alt={active.alt}
          priority={slide === 0}
        />
      </div>
      <div className="hero-art-label">
        <span className="orange-dot" />
        <span>
          MANY TECHNOLOGIES.
          <br />
          <strong>ONE SHARED FUTURE.</strong>
        </span>
      </div>
      {slide === 0 && (
        <div className="hero-signals">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M27 67L51 39L77 58" />
          </svg>
          {signals.map((item, index) => (
            <button
              key={item.title}
              className={`hero-signal${signal === index ? " is-selected" : ""}`}
              style={{ left: `${item.x}%`, top: `${item.y}%` }}
              onClick={() => setSignal(signal === index ? null : index)}
              aria-expanded={signal === index}
              aria-label={`Khám phá ${item.title}`}
            >
              <i />
              <span>{item.title}</span>
            </button>
          ))}
        </div>
      )}
      {signal !== null && slide === 0 && (
        <div className="hero-signal-detail" role="status">
          <button aria-label="Đóng thông tin công nghệ" onClick={() => setSignal(null)}>
            ×
          </button>
          <strong>{signals[signal].title}</strong>
          <p>{signals[signal].description}</p>
          <Link
            href={"/labs?cluster=" + encodeURIComponent(signals[signal].cluster) + "#lab-directory"}
          >
            Khám phá không gian <Arrow diagonal />
          </Link>
        </div>
      )}
      <div className="hero-media-footer">
        <figcaption>
          {active.source ? (
            <a href={active.source} target="_blank" rel="noreferrer">
              {active.caption} ↗
            </a>
          ) : (
            active.caption
          )}
        </figcaption>
        <div className="hero-slide-controls" aria-label="Chọn hình ảnh">
          {slides.map((item, index) => (
            <button
              key={item.src}
              onClick={() => {
                setSlide(index);
                setSignal(null);
              }}
              aria-label={`Xem hình ${index + 1}: ${item.caption}`}
              aria-pressed={slide === index}
            >
              <span />
            </button>
          ))}
          <button
            className="hero-next"
            onClick={() => {
              setSlide((slide + 1) % slides.length);
              setSignal(null);
            }}
            aria-label="Hình tiếp theo"
          >
            <Arrow />
          </button>
        </div>
      </div>
    </figure>
  );
}
