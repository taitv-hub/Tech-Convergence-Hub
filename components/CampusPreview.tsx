"use client";

import Link from "next/link";
import { useState } from "react";
import { floorRooms } from "./wayfinding/floor-rooms";
import { Arrow } from "./Arrow";
import { RoomName } from "./RoomName";

export function CampusPreview() {
  const [floor, setFloor] = useState(1);
  const [selected, setSelected] = useState("E104");
  const rooms = floorRooms(floor);
  const room = rooms.find((item) => item.id === selected) ?? rooms[0];
  return (
    <div className="campus-preview" aria-label="Khám phá mặt bằng Campus E">
      <div className="campus-preview-top">
        <span>
          <i className="orange-dot" /> CAMPUS E
        </span>
        <span>Chọn tầng để khám phá</span>
      </div>
      <div className="campus-floor-tabs" aria-label="Chọn tầng Campus E">
        {Array.from({ length: 8 }, (_, index) => (
          <button
            key={index}
            aria-pressed={floor === index}
            aria-label={index === 0 ? "Tầng trệt" : "Tầng " + index}
            onClick={() => {
              setFloor(index);
              setSelected(floorRooms(index)[0].id);
            }}
          >
            {index === 0 ? (
              "Trệt"
            ) : (
              <>
                <span className="floor-prefix">Tầng </span>
                {index}
              </>
            )}
          </button>
        ))}
      </div>
      <div className="campus-plan-stage" key={floor}>
        <svg viewBox="0 0 1040 800" aria-hidden="true">
          <path className="preview-shell" d="M32 32H978V712L32 676Z" />
          <path className="preview-corridor" d="M50 244H578M578 52V667M578 275H755M755 275V667" />
          {rooms.map((item) => {
            const [x1, y1, x2, y2] = item.box;
            return (
              <g
                key={item.id}
                className={room.id === item.id ? "preview-room is-selected" : "preview-room"}
              >
                {item.outline ? (
                  <polygon
                    points={item.outline.map(([x, y]) => `${32 + x * 94},${32 + y * 94}`).join(" ")}
                  />
                ) : (
                  <rect
                    x={32 + x1 * 94}
                    y={32 + y1 * 94}
                    width={(x2 - x1) * 94}
                    height={(y2 - y1) * 94}
                    rx="6"
                  />
                )}
                <circle cx={32 + item.door[0] * 94} cy={32 + item.door[1] * 94} r="7" />
              </g>
            );
          })}
          <g className="preview-stairs">
            <rect x="591" y="325" width="108" height="88" rx="4" />
            <path d="M601 341H688M601 357H688M601 373H688M601 389H688" />
            <text x="645" y="443">
              CT1
            </text>
          </g>
          {floor < 7 && (
            <g className="preview-stairs">
              <rect x="105" y="124" width="132" height="72" rx="4" />
              <path d="M115 138H226M115 153H226M115 168H226M115 183H226" />
              <text x="170" y="223">
                CT2
              </text>
            </g>
          )}
          <text className="preview-common" x="433" y="160">
            {floor === 0 ? "SẢNH VÀO" : "KHÔNG GIAN CHUNG"}
          </text>
        </svg>
        {rooms.map((item) => {
          const [x1, y1, x2, y2] = item.box;
          return (
            <button
              key={item.id}
              className={`preview-room-button${room.id === item.id ? " is-selected" : ""}`}
              style={{
                left: `${((32 + (x1 + x2) * 47) / 1040) * 100}%`,
                top: `${((32 + (y1 + y2) * 47) / 800) * 100}%`,
              }}
              onClick={() => setSelected(item.id)}
              aria-pressed={room.id === item.id}
              aria-label={`${item.id}: ${item.name}`}
            >
              {item.id.replace("+", " / ")}
            </button>
          );
        })}
      </div>
      <div className="campus-preview-detail" aria-live="polite">
        <div>
          <span>
            {room.id} · {floor === 0 ? "Tầng trệt" : "Tầng " + floor}
          </span>
          <h3><RoomName name={room.name} /></h3>
        </div>
        <Link
          className="preview-open"
          href={"/explore?room=" + encodeURIComponent(room.id)}
          aria-label={`Mở bản đồ và chỉ đường đến ${room.id}`}
        >
          <Arrow diagonal />
        </Link>
      </div>
    </div>
  );
}
