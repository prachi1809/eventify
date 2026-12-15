import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api, { getErrorMessage } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDate, formatPrice } from "../utils/format.js";

export default function EventDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .get(`/events/${id}`)
      .then(({ data }) => {
        if (!cancelled) setEvent(data);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <div className="container page muted">Loading event...</div>;

  if (!event) {
    return (
      <div className="container page empty">
        <h2>Event not found</h2>
        <p className="muted">{error}</p>
        <Link to="/" className="btn btn-primary">
          Back to events
        </Link>
      </div>
    );
  }

  const past = new Date(event.date) <= new Date();
  const soldOut = event.availableSeats === 0;
  const maxTickets = Math.min(10, event.availableSeats);

  const handleBook = async () => {
    if (!user) {
      navigate("/login", { state: { from: { pathname: `/events/${id}` } } });
      return;
    }

    setBooking(true);
    setError("");
    try {
      const { data } = await api.post("/bookings", { eventId: event._id, tickets });
      navigate("/my-bookings", {
        state: { message: `Booking confirmed. Your reference is ${data.reference}.` },
      });
    } catch (err) {
      setError(getErrorMessage(err));
      // Refresh seat count in case someone else booked meanwhile.
      try {
        const { data } = await api.get(`/events/${id}`);
        setEvent(data);
        setTickets(1);
      } catch {
        /* ignore refresh errors */
      }
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="container page">
      <Link to="/" className="back-link">
        Back to events
      </Link>

      <div className="details">
        <div className="details-main">
          <div
            className="details-image"
            style={event.imageUrl ? { backgroundImage: `url(${event.imageUrl})` } : undefined}
          />
          <span className="chip chip-dark">{event.category}</span>
          <h1>{event.title}</h1>
          <p className="details-meta">{formatDate(event.date)}</p>
          <p className="details-meta">{event.location}</p>
          <p className="details-description">{event.description}</p>
        </div>

        <aside className="booking-panel">
          <p className="price price-large">{formatPrice(event.price)}</p>
          <p className="muted">
            {past
              ? "This event has ended"
              : soldOut
              ? "No seats left"
              : `${event.availableSeats} of ${event.totalSeats} seats available`}
          </p>

          {!past && !soldOut && (
            <>
              <label className="field">
                <span>Tickets</span>
                <select
                  className="input"
                  value={tickets}
                  onChange={(e) => setTickets(Number(e.target.value))}
                >
                  {Array.from({ length: maxTickets }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>

              <div className="total-row">
                <span>Total</span>
                <strong>{formatPrice(event.price * tickets)}</strong>
              </div>

              {error && <p className="alert alert-error">{error}</p>}

              <button className="btn btn-primary btn-block" onClick={handleBook} disabled={booking}>
                {booking ? "Booking..." : user ? "Book tickets" : "Log in to book"}
              </button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
