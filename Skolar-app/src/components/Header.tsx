import { Link } from "react-router-dom";

export default function Header() {
  return (
    <header className="app-header">
      <Link className="brand" to="/courses">SkolarX</Link>
      <nav><Link to="/courses">My Courses</Link></nav>
    </header>
  );
}
