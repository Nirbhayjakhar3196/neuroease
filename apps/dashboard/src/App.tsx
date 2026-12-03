import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppStoreProvider } from "./hooks/useAppStore";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { PublicLayout } from "./layouts/PublicLayout";
import { AccessibilityPage } from "./pages/AccessibilityPage";
import { ActionMapDetailPage } from "./pages/ActionMapDetailPage";
import { ActionMapsListPage } from "./pages/ActionMapsListPage";
import { LoginPage, SignupPage } from "./pages/AuthPages";
import { CoursesPage } from "./pages/CoursesPage";
import { CreateActionMapPage } from "./pages/CreateActionMapPage";
import { HelpPage } from "./pages/HelpPage";
import { LandingPage } from "./pages/LandingPage";
import { LibraryPage } from "./pages/LibraryPage";
import { OverviewPage } from "./pages/OverviewPage";
import {
  AboutPage,
  AccessibilityInfoPage,
  FeaturesPage,
  HowItWorksPage,
} from "./pages/PublicInfoPages";
import { SettingsPage } from "./pages/SettingsPage";

export function App() {
  return (
    <AppStoreProvider>
      <BrowserRouter>
        <Routes>
          {/* Public website routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/accessibility-info" element={<AccessibilityInfoPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
          </Route>

          {/* Student workspace routes */}
          <Route path="/app" element={<DashboardLayout />}>
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route path="dashboard" element={<OverviewPage />} />
            <Route path="action-maps" element={<ActionMapsListPage />} />
            <Route path="action-maps/new" element={<CreateActionMapPage />} />
            <Route path="action-maps/:id" element={<ActionMapDetailPage />} />
            <Route path="library" element={<LibraryPage />} />
            <Route path="accessibility" element={<AccessibilityPage />} />
            <Route path="courses" element={<CoursesPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="help" element={<HelpPage />} />
          </Route>

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppStoreProvider>
  );
}

export default App;

