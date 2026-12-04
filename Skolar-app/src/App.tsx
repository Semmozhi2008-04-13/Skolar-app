import { Navigate, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import CourseListPage from "./pages/CourseListPage";
import CourseBuilderPage from "./pages/CourseBuilderPage";

export default function App() {
  return <Routes>
    <Route path="/" element={<Navigate to="/courses" replace />} />
    <Route path="/courses" element={<><Header /><CourseListPage /></>} />
    <Route path="/courses/:id" element={<CourseBuilderPage />} />
    <Route path="*" element={<><Header /><main className="page-shell"><h1>Page not found</h1><a href="/courses">Return to courses</a></main></>} />
  </Routes>;
}
