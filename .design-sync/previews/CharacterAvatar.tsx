import { CharacterAvatar } from "haru-app";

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
      <CharacterAvatar size="sm" />
      <span style={{ fontSize: 11, color: "#6b7280" }}>sm</span>
    </div>
  );
}

export function Medium() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
      }}
    >
      <CharacterAvatar size="md" />
      <span style={{ fontSize: 11, color: "#6b7280" }}>md (default)</span>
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
      <CharacterAvatar size="lg" />
      <span style={{ fontSize: 11, color: "#6b7280" }}>lg</span>
    </div>
  );
}

export function AllSizes() {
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
        <CharacterAvatar size="sm" />
        <span style={{ fontSize: 10, color: "#6b7280" }}>sm</span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
        }}
      >
        <CharacterAvatar size="md" />
        <span style={{ fontSize: 10, color: "#6b7280" }}>md</span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
        }}
      >
        <CharacterAvatar size="lg" />
        <span style={{ fontSize: 10, color: "#6b7280" }}>lg</span>
      </div>
    </div>
  );
}
