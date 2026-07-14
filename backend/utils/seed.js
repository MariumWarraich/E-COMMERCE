// Seeds MongoDB with a demo admin, a demo user, categories, and products so
// the app is fully explorable immediately after setup.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../models/connectDB');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');

function slugify(str) {
  return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

const categories = [
  { name: 'Audio', description: 'Headphones, speakers, and sound gear' },
  { name: 'Wearables', description: 'Watches, trackers, and smart accessories' },
  { name: 'Home & Living', description: 'Everyday objects for a calmer home' },
  { name: 'Bags & Travel', description: 'Carry-alls for work and wandering' },
  { name: 'Desk & Office', description: 'Tools for a focused workspace' },
];

const products = [
  { name: 'Aria Wireless Headphones', category: 'Audio', price: 179, discountPrice: 149, stock: 34, rating: 4.6, popularity: 82, description: 'Over-ear headphones tuned for warmth, with 40-hour battery life and adaptive noise cancelling.' },
  { name: 'Pebble Bluetooth Speaker', category: 'Audio', price: 89, stock: 60, rating: 4.2, popularity: 51, description: 'A palm-sized speaker with room-filling sound and a soft-touch shell that survives drops.' },
  { name: 'Orbit Smartwatch', category: 'Wearables', price: 249, discountPrice: 219, stock: 22, rating: 4.4, popularity: 74, description: 'Tracks sleep, workouts, and heart rate with a week-long battery and a crisp always-on display.' },
  { name: 'Loop Fitness Band', category: 'Wearables', price: 59, stock: 80, rating: 4.0, popularity: 40, description: 'A lightweight fitness tracker with 14 sport modes and water resistance to 50 metres.' },
  { name: 'Linen Throw Blanket', category: 'Home & Living', price: 65, stock: 45, rating: 4.7, popularity: 66, description: 'Pre-washed linen-cotton blend that softens with every wash. Woven in small batches.' },
  { name: 'Amber Table Lamp', category: 'Home & Living', price: 118, stock: 18, rating: 4.5, popularity: 38, description: 'A dimmable lamp with a hand-blown glass shade that casts a warm, even glow.' },
  { name: 'Ceramic Pour-Over Set', category: 'Home & Living', price: 48, stock: 52, rating: 4.8, popularity: 59, description: 'A matte-glazed dripper and carafe, sized for two cups, dishwasher safe.' },
  { name: 'Voyage Weekender Bag', category: 'Bags & Travel', price: 159, discountPrice: 135, stock: 27, rating: 4.5, popularity: 63, description: 'Water-resistant canvas duffel with a dedicated shoe pocket and padded strap.' },
  { name: 'Transit Laptop Sleeve', category: 'Bags & Travel', price: 39, stock: 90, rating: 4.3, popularity: 44, description: 'Slim, felt-lined sleeve that fits laptops up to 16 inches, with a card pocket.' },
  { name: 'Drift Standing Desk Converter', category: 'Desk & Office', price: 219, stock: 15, rating: 4.4, popularity: 55, description: 'A two-tier riser that lifts your monitor and keyboard for effortless sit-stand switching.' },
  { name: 'Focus Desk Lamp', category: 'Desk & Office', price: 74, stock: 40, rating: 4.6, popularity: 47, description: 'Flicker-free LED task lamp with three colour temperatures and a USB-C charging port.' },
  { name: 'Slate Notebook Trio', category: 'Desk & Office', price: 28, stock: 120, rating: 4.9, popularity: 71, description: 'Three dot-grid notebooks with a stitched spine that lies flat on any page.' },
];

async function run() {
  await connectDB();

  const userCount = await User.countDocuments();
  if (userCount > 0) {
    console.log('Database already seeded — skipping. Drop the "axorvian" database to reseed.');
    process.exit(0);
  }

  const adminPass = await bcrypt.hash('Admin@123', 10);
  const userPass = await bcrypt.hash('User@123', 10);
  await User.create({ name: 'Axorvian Admin', email: 'admin@axorvian.com', password: adminPass, role: 'admin' });
  await User.create({ name: 'Demo Shopper', email: 'user@axorvian.com', password: userPass, role: 'user' });

  const catDocs = {};
  for (const c of categories) {
    const doc = await Category.create({ name: c.name, slug: slugify(c.name), description: c.description });
    catDocs[c.name] = doc;
  }

  for (const p of products) {
    await Product.create({
      name: p.name,
      slug: slugify(p.name),
      description: p.description,
      price: p.price,
      discountPrice: p.discountPrice || null,
      stock: p.stock,
      category: catDocs[p.category]._id,
      images: [],
      rating: p.rating,
      popularity: p.popularity,
    });
  }

  console.log('Seed complete.');
  console.log('Admin login:  admin@axorvian.com / Admin@123');
  console.log('User login:   user@axorvian.com / User@123');
  process.exit(0);
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
