import { Link } from "react-router";
import ThemeToggle from "../../../components/ThemeToggle.jsx";
import "../style/NotFound.scss";

export default function NotFound() {
  return (
    <div className="not-found">
      <div className="not-found__glow" aria-hidden="true" />

      <div style={{ position: "fixed", top: "1rem", right: "1rem", zIndex: 10 }}>
        <ThemeToggle />
      </div>

      <main className="not-found__card">
        <span className="not-found__code">404</span>
        <h1>Page not found</h1>
        <p>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="not-found__btn">Back to home</Link>
      </main>
    </div>
  );
}
