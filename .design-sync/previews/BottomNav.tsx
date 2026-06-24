import { BottomNav, MemoryRouter } from "haru-app";

export function Default() {
  return (
    <MemoryRouter initialEntries={["/chat"]}>
      <div
        style={{ maxWidth: 390, background: "#f9fafb", position: "relative" }}
      >
        <BottomNav />
      </div>
    </MemoryRouter>
  );
}

export function MoodActive() {
  return (
    <MemoryRouter initialEntries={["/mood"]}>
      <div style={{ maxWidth: 390, background: "#f9fafb" }}>
        <BottomNav />
      </div>
    </MemoryRouter>
  );
}

export function SettingsActive() {
  return (
    <MemoryRouter initialEntries={["/settings"]}>
      <div style={{ maxWidth: 390, background: "#f9fafb" }}>
        <BottomNav />
      </div>
    </MemoryRouter>
  );
}
