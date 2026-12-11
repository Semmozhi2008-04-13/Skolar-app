import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";

import { useAppDispatch } from "./app/hooks";
import { setRouterNavigate } from "./app/routerMiddleware";
import { setCurrentRoute } from "./features/router/routerSlice";
import { bootstrapFromServer } from "./features/sync/syncSlice";
import { Toaster } from "./components/ui/toaster";
import { EmptyState } from "./components/common/EmptyState";
import { AppLayout } from "./components/layout/AppLayout";
import { ConceptPage } from "./pages/ConceptPage";
import { CourseBuilderPage } from "./pages/CourseBuilderPage";
import { CoursePreviewPage } from "./pages/CoursePreviewPage";
import { CourseStudyPage } from "./pages/CourseStudyPage";
import { CreateCoursePage } from "./pages/CreateCoursePage";
import { DashboardPage } from "./pages/DashboardPage";

function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <EmptyState
      title="Page not found"
      description="The page you requested does not exist in SkolarX."
      actionLabel="Go to Dashboard"
      onAction={() => navigate("/dashboard")}
    />
  );
}

export default function App() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setRouterNavigate(navigate);
    return () => {
      setRouterNavigate(null);
    };
  }, [navigate]);

  useEffect(() => {
    dispatch(setCurrentRoute(location.pathname));
  }, [dispatch, location.pathname]);

  useEffect(() => {
    void dispatch(bootstrapFromServer());
  }, [dispatch]);

  return (
    <>
      <Toaster />

      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/dashboard"
            element={<DashboardPage key="dashboard" initialScope="all" />}
          />
          <Route
            path="/courses"
            element={<DashboardPage key="courses" initialScope="all" />}
          />
          <Route
            path="/my-courses"
            element={<DashboardPage key="my-courses" initialScope="my" />}
          />
          <Route path="/courses/create" element={<CreateCoursePage />} />
          <Route path="/courses/:courseId" element={<CourseBuilderPage />} />
          <Route
            path="/courses/:courseId/builder"
            element={<CourseBuilderPage />}
          />
          <Route
            path="/courses/:courseId/preview"
            element={<CoursePreviewPage />}
          />
          <Route
            path="/courses/:courseId/study"
            element={<CourseStudyPage />}
          />
          <Route path="/concepts" element={<ConceptPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
