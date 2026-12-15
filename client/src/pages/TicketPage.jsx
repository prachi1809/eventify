import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../api.js";
import { formatDate, formatPrice } from "../utils/format.js";

export default function TicketPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/bookings/${id}`)
      .then(({ data }) => setBooking(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="container page muted">Loading ticket...</div>;

  if (!booking) {
    return (
      <div className="container page empty">
        <h2>Ticket not found</h2>
        <p className="muted">{error}</p>
        <Link to="/my-bookings" className="btn btn-primary">
          Back to my bookings
        </Link>
      </div>
    );
  }

  const { event, user } = booking;

  return (
    <div className="container page">
      <div className="no-print row-between">
        <Link to="/my-bookings" className="back-link">
          Back to my bookings
        </Link>
        <button className="btn btn-primary" onClick={() => window.print()}>
          Print ticket
        </button>
      </div>

      <div className="full-ticket">
        <div className="full-ticket-main">
          <p className="muted">Admit {booking.tickets}</p>
          <h1>{event.title}</h1>
          <p className="details-meta">{formatDate(event.date)}</p>
          <p className="details-meta">{event.location}</p>

          <dl className="ticket-facts">
            <div>
              <dt>Name</dt>
              <dd>{user.name}</dd>
            </div>
            <div>
              <dt>Tickets</dt>
              <dd>{booking.tickets}</dd>
            </div>
            <div>
              <dt>Paid</dt>
              <dd>{formatPrice(booking.totalPrice)}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{booking.status === "confirmed" ? "Confirmed" : "Cancelled"}</dd>
            </div>
          </dl>
        </div>

        <div className="full-ticket-stub">
          <p className="muted">Booking reference</p>
          <p className="reference-big">{booking.reference}</p>
          <div className="barcode" aria-hidden="true" />
          <p className="muted small">Show this at the entrance</p>
        </div>
      </div>
    </div>
  );
}
