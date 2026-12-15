import { Link } from "react-router-dom";
import { formatPrice, formatShortDate } from "../utils/format.js";

export default function EventCard({ event }) {
  const { day, month } = formatShortDate(event.date);
  const soldOut = event.availableSeats === 0;
  const past = new Date(event.date) <= new Date();
  const fewLeft = !soldOut && event.availableSeats <= 10;

  return (
    <Link to={`/events/${event._id}`} className="ticket">
      <div
        className="ticket-image"
        style={event.imageUrl ? { backgroundImage: `url(${event.imageUrl})` } : undefined}
      >
        <span className="chip">{event.category}</span>
      </div>

      <div className="ticket-body">
        <div className="ticket-date">
          <strong>{day}</strong>
          <span>{month}</span>
        </div>
        <div className="ticket-info">
          <h3>{event.title}</h3>
          <p className="muted">{event.location}</p>
        </div>
      </div>

      <div className="ticket-stub">
        <span className="price">{formatPrice(event.price)}</span>
        {past ? (
          <span className="status status-muted">Ended</span>
        ) : soldOut ? (
          <span className="status status-danger">Sold out</span>
        ) : fewLeft ? (
          <span className="status status-warn">{event.availableSeats} left</span>
        ) : (
          <span className="status status-ok">{event.availableSeats} seats</span>
        )}
      </div>
    </Link>
  );
}
