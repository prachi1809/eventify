import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api, { getErrorMessage } from "../api.js";
import { formatDate, formatPrice } from "../utils/format.js";

export default function MyBookings() {
  const location = useLocation();
  const successMessage = location.state?.message;

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/bookings/mine")
      .then(({ data }) => setBookings(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      const { data } = await api.put(`/bookings/${id}/cancel`);
      setBookings((prev) => prev.map((b) => (b._id === id ? data : b)));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="container page">
      <h1>My bookings</h1>
      {successMessage && <p className="alert alert-success">{successMessage}</p>}
      {error && <p className="alert alert-error">{error}</p>}
      {loading && <p className="muted">Loading bookings...</p>}

      {!loading && bookings.length === 0 && (
        <div className="empty">
          <h3>You have no bookings yet</h3>
          <p className="muted">Find an event you like and book your first ticket.</p>
          <Link to="/" className="btn btn-primary">
            Browse events
          </Link>
        </div>
      )}

      <div className="list">
        {bookings.map((b) => {
          const upcoming = new Date(b.event.date) > new Date();
          return (
            <div key={b._id} className={`card booking ${b.status === "cancelled" ? "is-cancelled" : ""}`}>
              <div>
                <p className="muted reference">{b.reference}</p>
                <h3>
                  <Link to={`/events/${b.event._id}`}>{b.event.title}</Link>
                </h3>
                <p className="muted">{formatDate(b.event.date)}</p>
                <p className="muted">{b.event.location}</p>
              </div>
              <div className="booking-side">
                <p>
                  {b.tickets} ticket{b.tickets > 1 ? "s" : ""} · <strong>{formatPrice(b.totalPrice)}</strong>
                </p>
                {b.status === "cancelled" ? (
                  <span className="status status-muted">Cancelled</span>
                ) : (
                  <>
                    <span className="status status-ok">Confirmed</span>
                    <Link to={`/my-bookings/${b._id}`} className="btn btn-ghost btn-small">
                      View ticket
                    </Link>
                    {upcoming && (
                      <button className="btn btn-ghost btn-small" onClick={() => handleCancel(b._id)}>
                        Cancel booking
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
