import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api.js";
import { formatDate, formatPrice } from "../utils/format.js";

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [eventsRes, bookingsRes] = await Promise.all([
        api.get("/events"),
        api.get("/bookings"),
      ]);
      setEvents(eventsRes.data);
      setBookings(bookingsRes.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (event) => {
    if (!window.confirm(`Delete "${event.title}" and all its bookings?`)) return;
    try {
      await api.delete(`/events/${event._id}`);
      setLoading(true);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const revenue = confirmed.reduce((sum, b) => sum + b.totalPrice, 0);
  const ticketsSold = confirmed.reduce((sum, b) => sum + b.tickets, 0);

  return (
    <div className="container page">
      <div className="row-between">
        <h1>Admin dashboard</h1>
        <Link to="/admin/events/new" className="btn btn-primary">
          Add event
        </Link>
      </div>

      {error && <p className="alert alert-error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}

      <div className="stats">
        <div className="card stat">
          <span className="muted">Events</span>
          <strong>{events.length}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Tickets sold</span>
          <strong>{ticketsSold}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Revenue</span>
          <strong>{formatPrice(revenue)}</strong>
        </div>
      </div>

      <h2>Events</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Date</th>
              <th>Price</th>
              <th>Seats left</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e._id}>
                <td>{e.title}</td>
                <td>{formatDate(e.date)}</td>
                <td>{formatPrice(e.price)}</td>
                <td>
                  {e.availableSeats} / {e.totalSeats}
                </td>
                <td className="actions">
                  <Link to={`/admin/events/${e._id}/edit`} className="btn btn-ghost btn-small">
                    Edit
                  </Link>
                  <button className="btn btn-danger btn-small" onClick={() => handleDelete(e)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>All bookings</h2>
      {bookings.length === 0 ? (
        <p className="muted">No bookings yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Event</th>
                <th>Tickets</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td>
                    {b.user.name}
                    <br />
                    <span className="muted">{b.user.email}</span>
                  </td>
                  <td>{b.event.title}</td>
                  <td>{b.tickets}</td>
                  <td>{formatPrice(b.totalPrice)}</td>
                  <td>
                    <span className={`status ${b.status === "confirmed" ? "status-ok" : "status-muted"}`}>
                      {b.status === "confirmed" ? "Confirmed" : "Cancelled"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
