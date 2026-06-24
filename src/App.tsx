import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { OnboardingPage } from "./pages/OnboardingPage";
import { ChatPage } from "./pages/ChatPage";
import { HaruAvatar } from "./components/HaruAvatar";
import { loadProfile } from "./lib/storage";

// 主機能（オンボーディング・チャット）は初回バンドルに含める。
// それ以外は遅延読み込みし、recharts などの重い依存を初回ロードから外す。
const MoodPage = lazy(() =>
  import("./pages/MoodPage").then((m) => ({ default: m.MoodPage })),
);
const AdminPage = lazy(() =>
  import("./pages/AdminPage").then((m) => ({ default: m.AdminPage })),
);
const SettingsPage = lazy(() =>
  import("./pages/SettingsPage").then((m) => ({ default: m.SettingsPage })),
);
const PrivacyPage = lazy(() =>
  import("./pages/PrivacyPage").then((m) => ({ default: m.PrivacyPage })),
);
const TermsPage = lazy(() =>
  import("./pages/TermsPage").then((m) => ({ default: m.TermsPage })),
);

function RootRedirect() {
  const profile = loadProfile();
  return <Navigate to={profile ? "/chat" : "/onboarding"} replace />;
}

function PageLoader() {
  return (
    <div className="flex h-dvh items-center justify-center bg-gray-50">
      <div className="animate-pulse">
        <HaruAvatar size={48} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/mood" element={<MoodPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
