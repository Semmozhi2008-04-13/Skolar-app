import { useState } from "react";
import { useCourses } from "../context/CourseContext";
import CourseCard from "../components/CourseCard";

export default function CourseListPage() {
  const { courses, dispatch } = useCourses();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [showForm, setShowForm] = useState(false);

  function createCourse(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    dispatch({ type: "ADD_COURSE", payload: { title, description } });
    setTitle("");
    setDescription("");
    setShowForm(false);
  }

  return (
    <main className="page-shell">
      <div className="page-title-row"><div><span className="eyebrow">YOUR WORKSPACE</span><h1>My Courses</h1><p>Manage and organize your learning content.</p></div><button onClick={() => setShowForm((value) => !value)}>+ Create course</button></div>
      {showForm && <form className="panel create-form" onSubmit={createCourse}><h2>Create a course</h2><label>Course title<input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. TypeScript Essentials" required /></label><label>Description<textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What will students learn?" /></label><div className="button-row"><button type="submit">Create course</button><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button></div></form>}
      {courses.length === 0 ? <div className="panel empty-state">No courses yet. Create your first course.</div> : <div className="course-grid">{courses.map((course) => <CourseCard key={course.id} course={course} onDelete={(id) => { if (window.confirm("Delete this course?")) dispatch({ type: "DELETE_COURSE", payload: { courseId: id } }); }} />)}</div>}
    </main>
  );
}
