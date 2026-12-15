export const formatDate = (value) =>
  new Date(value).toLocaleString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export const formatShortDate = (value) => {
  const d = new Date(value);
  return {
    day: d.toLocaleString("en-IN", { day: "numeric" }),
    month: d.toLocaleString("en-IN", { month: "short" }),
  };
};

export const formatPrice = (price) =>
  price === 0 ? "Free" : `₹${Number(price).toLocaleString("en-IN")}`;

// Converts a date to the value format <input type="datetime-local"> expects.
export const toLocalInput = (value) => {
  const d = new Date(value);
  const offsetMs = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offsetMs).toISOString().slice(0, 16);
};
