import { HaruAvatar } from "haru-app";

export function Small() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
      }}
    >
      <HaruAvatar size={32} />
      <span style={{ fontSize: 11, color: "#6b7280" }}>size=32</span>
    </div>
  );
}

export function Default() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
      }}
    >
      <HaruAvatar size={64} />
      <span style={{ fontSize: 11, color: "#6b7280" }}>size=64 (default)</span>
    </div>
  );
}

export function Large() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
      }}
    >
      <HaruAvatar size={96} />
      <span style={{ fontSize: 11, color: "#6b7280" }}>size=96</span>
    </div>
  );
}

export function Sizes() {
  return (
    <div
      style={{ display: "flex", alignItems: "flex-end", gap: 16, padding: 8 }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
        }}
      >
        <HaruAvatar size={24} />
        <span style={{ fontSize: 10, color: "#6b7280" }}>24</span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
        }}
      >
        <HaruAvatar size={40} />
        <span style={{ fontSize: 10, color: "#6b7280" }}>40</span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
        }}
      >
        <HaruAvatar size={64} />
        <span style={{ fontSize: 10, color: "#6b7280" }}>64</span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
        }}
      >
        <HaruAvatar size={96} />
        <span style={{ fontSize: 10, color: "#6b7280" }}>96</span>
      </div>
    </div>
  );
}
