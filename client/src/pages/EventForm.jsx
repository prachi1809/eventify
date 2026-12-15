import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api, { getErrorMessage } from "../api.js";
import { toLocalInput } from "../utils/format.js";

const CATEGORIES = ["Music", "Tech", "Sports", "Art", "Food", "Business", "Other"];

const emptyForm = {
  title: "",
  description: "",
  location: "",
  date: "",
  price: 0,
  totalSeats: 50,
  category: "Other",
  imageUrl: "",
};

export default function EventForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/events/${id}`)
      .then(({ data }) => {
        setForm({
          title: data.title,
          description: data.description,
          location: data.location,
          date: toLocalInput(data.date),
          price: data.price,
          totalSeats: data.totalSeats,
          category: data.category,
          imageUrl: data.imageUrl || "",
        });
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      ...form,
      date: new Date(form.date).toISOString(),
      price: Number(form.price),
      totalSeats: Number(form.totalSeats),
    };

    try {
      if (isEdit) await api.put(`/events/${id}`, payload);
      else await api.post("/events", payload);
      navigate("/admin");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="container page muted">Loading event...</div>;

  return (
    <div className="container page">
      <Link to="/admin" className="back-link">
        Back to dashboard
      </Link>
      <form className="card form-card wide" onSubmit={handleSubmit}>
        <h2>{isEdit ? "Edit event" : "Add event"}</h2>
        {error && <p className="alert alert-error">{error}</p>}

        <label className="field">
          <span>Title</span>
          <input className="input" name="title" value={form.title} onChange={handleChange} required />
        </label>

        <label className="field">
          <span>Description</span>
          <textarea
            className="input"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            required
          />
        </label>

        <label className="field">
          <span>Location</span>
          <input className="input" name="location" value={form.location} onChange={handleChange} required />
        </label>

        <div className="two-col">
          <label className="field">
            <span>Date and time</span>
            <input
              className="input"
              type="datetime-local"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
            />
          </label>
          <label className="field">
            <span>Category</span>
            <select className="input" name="category" value={form.category} onChange={handleChange}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="two-col">
          <label className="field">
            <span>Ticket price (₹, 0 for free)</span>
            <input
              className="input"
              type="number"
              min="0"
              name="price"
              value={form.price}
              onChange={handleChange}
              required
            />
          </label>
          <label className="field">
            <span>Total seats</span>
            <input
              className="input"
              type="number"
              min="1"
              name="totalSeats"
              value={form.totalSeats}
              onChange={handleChange}
              required
            />
          </label>
        </div>

        <label className="field">
          <span>Image URL (optional)</span>
          <input className="input" name="imageUrl" value={form.imageUrl} onChange={handleChange} />
        </label>

        <button className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : isEdit ? "Save changes" : "Create event"}
        </button>
      </form>
    </div>
  );
}
