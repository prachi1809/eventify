import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api.js";
import EventCard from "../components/EventCard.jsx";

const CATEGORIES = ["All", "Music", "Tech", "Sports", "Art", "Food", "Business", "Other"];

export default function Home() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    // Wait briefly after typing so we do not call the API on every keystroke.
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("/events", { params: { search, category, upcoming: true } });
        if (!cancelled) {
          setEvents(data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, category]);

  return (
    <div className="container page">
      <section className="hero">
        <h1>Find your next night out</h1>
        <p className="muted">
          Concerts, workshops, races and more. Pick an event, choose your seats, done.
        </p>
        <input
          className="input search"
          type="search"
          placeholder="Search by event name or city"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filters">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`filter ${category === c ? "active" : ""}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      {error && <p className="alert alert-error">{error}</p>}
      {loading && <p className="muted">Loading events...</p>}

      {!loading && !error && events.length === 0 && (
        <div className="empty">
          <h3>No events match your search</h3>
          <p className="muted">Try a different name or choose another category.</p>
        </div>
      )}

      <div className="grid">
        {events.map((event) => (
          <EventCard key={event._id} event={event} />
        ))}
      </div>
    </div>
  );
}
