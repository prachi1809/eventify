import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Event from "./models/Event.js";
import Booking from "./models/Booking.js";

const daysFromNow = (days, hour = 18) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const run = async () => {
  await connectDB();

  await Booking.deleteMany();
  await Event.deleteMany();
  await User.deleteMany();

  const admin = await User.create({
    name: "Admin",
    email: "admin@example.com",
    password: "admin123",
    role: "admin",
  });
  await User.create({
    name: "Demo User",
    email: "user@example.com",
    password: "user123",
  });

  const events = [
    {
      title: "Indie Night Live",
      description: "Four local bands, one open-air stage. Gates open at 5 PM, first act at 6.",
      location: "Jawaharlal Nehru Stadium Grounds, New Delhi",
      date: daysFromNow(10),
      price: 799,
      totalSeats: 200,
      category: "Music",
      imageUrl: "https://picsum.photos/seed/indie-night/800/500",
    },
    {
      title: "Build with AI Workshop",
      description: "A hands-on day of building small AI apps. Bring a laptop; we provide the rest.",
      location: "India Habitat Centre, New Delhi",
      date: daysFromNow(14, 10),
      price: 499,
      totalSeats: 80,
      category: "Tech",
      imageUrl: "https://picsum.photos/seed/ai-workshop/800/500",
    },
    {
      title: "City Half Marathon",
      description: "21 km through the city's heritage route. Medals and breakfast at the finish line.",
      location: "Rajpath, New Delhi",
      date: daysFromNow(21, 6),
      price: 1200,
      totalSeats: 500,
      category: "Sports",
      imageUrl: "https://picsum.photos/seed/marathon/800/500",
    },
    {
      title: "Watercolour Weekend",
      description: "Two relaxed sessions with a working artist. All materials included.",
      location: "Lalit Kala Akademi, New Delhi",
      date: daysFromNow(7, 11),
      price: 650,
      totalSeats: 25,
      category: "Art",
      imageUrl: "https://picsum.photos/seed/watercolour/800/500",
    },
    {
      title: "Street Food Festival",
      description: "Forty stalls from across the country, live cooking demos and a dessert lane.",
      location: "Dilli Haat, New Delhi",
      date: daysFromNow(5, 12),
      price: 150,
      totalSeats: 1000,
      category: "Food",
      imageUrl: "https://picsum.photos/seed/street-food/800/500",
    },
    {
      title: "Startup Founders Meetup",
      description: "Short talks, open networking and a live investor Q&A.",
      location: "WeWork Connaught Place, New Delhi",
      date: daysFromNow(30, 17),
      price: 0,
      totalSeats: 120,
      category: "Business",
      imageUrl: "https://picsum.photos/seed/founders/800/500",
    },
  ].map((e) => ({ ...e, availableSeats: e.totalSeats, createdBy: admin._id }));

  await Event.insertMany(events);

  console.log("Seed complete");
  console.log("Admin login: admin@example.com / admin123");
  console.log("User login:  user@example.com / user123");
  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
