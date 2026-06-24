import { ConsentCard } from "haru-app";

export function Initial() {
  return (
    <div style={{ maxWidth: 360, padding: 16, background: "#f9fafb" }}>
      <ConsentCard onChoice={() => {}} onClose={() => {}} />
    </div>
  );
}
