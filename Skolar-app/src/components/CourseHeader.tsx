import { useState } from "react";
import type { Course } from "../types/course";

export default function CourseHeader({ course, onSave }: { course: Course; onSave: (title: string, description: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(course.title);
  const [description, setDescription] = useState(course.description);

  function save() {
    if (!title.trim()) return;
    onSave(title, description);
    setEditing(false);
  }

  return (
    <section className="builder-heading">
      {editing ? <>
        <input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Course title" />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} aria-label="Course description" />
        <div className="button-row"><button onClick={save}>Save changes</button><button className="secondary-button" onClick={() => setEditing(false)}>Cancel</button></div>
      </> : <>
        <div><span className="eyebrow">COURSE BUILDER</span><h1>{course.title}</h1><p>{course.description}</p></div>
        <button className="secondary-button" onClick={() => setEditing(true)}>Edit details</button>
      </>}
    </section>
  );
}
