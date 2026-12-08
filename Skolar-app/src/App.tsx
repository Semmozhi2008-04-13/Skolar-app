import { Navigate, Route, Routes } from "react-router-dom";

import { Toaster } from "./components/ui/toaster";
import { AppLayout } from "./components/layout/AppLayout";
import { DashboardPage } from "./pages/DashboardPage";
import { CourseBuilderPage } from "./pages/CourseBuilderPage";
import { PersistenceBridge } from "./components/PersistenceBridge";

export default function App() {
  return (
    <>
      <Toaster />
      <PersistenceBridge />

      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />

          <Route
            path="/courses/:courseId"
            element={<CourseBuilderPage />}
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}