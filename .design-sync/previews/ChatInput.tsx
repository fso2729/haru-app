import { ChatInput } from "haru-app";

export function Default() {
  return (
    <div style={{ maxWidth: 360, background: "#f9fafb" }}>
      <ChatInput onSend={() => {}} />
    </div>
  );
}

export function Disabled() {
  return (
    <div style={{ maxWidth: 360, background: "#f9fafb" }}>
      <ChatInput onSend={() => {}} disabled />
    </div>
  );
}

export function WithError() {
  return (
    <div style={{ maxWidth: 360, background: "#f9fafb" }}>
      <ChatInput onSend={() => {}} hasError onRetry={() => {}} />
    </div>
  );
}
