import { Routes, Route, Navigate } from "react-router-dom";

import CourseListPage from "./pages/courselistpage";
import CourseBuilderPage from "./pages/CourseBuilderPage";

import "./App.css";

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/courses" replace />}
      />

      <Route
        path="/courses"
        element={<CourseListPage />}
      />

      <Route
        path="/courses/:id"
        element={<CourseBuilderPage />}
      />
    </Routes>
  );
}

export default App;