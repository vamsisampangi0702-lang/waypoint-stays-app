const bcrypt = require('bcryptjs');
const db = require('./db');

// Clear existing data
db.exec('DELETE FROM reviews; DELETE FROM bookings; DELETE FROM listings; DELETE FROM users;');
db.exec("DELETE FROM sqlite_sequence WHERE name IN ('reviews','bookings','listings','users');");

const insertUser = db.prepare(
  `INSERT INTO users (name, email, password_hash, is_host, avatar_seed) VALUES (?, ?, ?, ?, ?)`
);

const hash = (pw) => bcrypt.hashSync(pw, 8);

const hosts = [
  { name: 'Mara Sinclair', email: 'mara@waypoint.test' },
  { name: 'Kenji Watanabe', email: 'kenji@waypoint.test' },
  { name: 'Amara Diallo', email: 'amara@waypoint.test' },
  { name: 'Sofia Rey', email: 'sofia@waypoint.test' },
];
const hostIds = hosts.map(
  (h) => insertUser.run(h.name, h.email, hash('password123'), 1, h.name.split(' ')[0]).lastInsertRowid
);

// A demo guest account for easy testing
insertUser.run('Jordan Lee', 'guest@waypoint.test', hash('password123'), 0, 'Jordan');

const insertListing = db.prepare(`
  INSERT INTO listings
  (host_id, title, description, property_type, city, country, address, price_per_night, cleaning_fee, max_guests, bedrooms, beds, baths, amenities, images, rating, review_count, instant_book)
  VALUES (@host_id, @title, @description, @property_type, @city, @country, @address, @price_per_night, @cleaning_fee, @max_guests, @bedrooms, @beds, @baths, @amenities, @images, @rating, @review_count, @instant_book)
`);

const img = (seed, n = 3) =>
  JSON.stringify(
    Array.from({ length: n }, (_, i) => `https://picsum.photos/seed/${seed}-${i}/900/600`)
  );

const listings = [
  {
    host_id: hostIds[0],
    title: 'Sunlit Loft Above the Tagus',
    description:
      'A converted riverside warehouse loft with exposed beams, a wraparound balcony, and slow mornings over Lisbon rooftops. Walk to Alfama in 10 minutes.',
    property_type: 'Entire loft',
    city: 'Lisbon',
    country: 'Portugal',
    address: 'Rua de Santa Justa 12',
    price_per_night: 128,
    cleaning_fee: 35,
    max_guests: 4,
    bedrooms: 2,
    beds: 2,
    baths: 1,
    amenities: JSON.stringify(['Wifi', 'Kitchen', 'Washer', 'River view', 'Self check-in', 'Air conditioning']),
    images: img('lisbon-loft'),
    rating: 4.92,
    review_count: 214,
    instant_book: 1,
  },
  {
    host_id: hostIds[1],
    title: 'Machiya Townhouse, Gion Quarter',
    description:
      'A restored century-old machiya with a private tsuboniwa courtyard garden, tatami sleeping room, and cedar soaking tub. Steps from Gion’s lantern-lit lanes.',
    property_type: 'Entire house',
    city: 'Kyoto',
    country: 'Japan',
    address: 'Higashiyama-ku',
    price_per_night: 210,
    cleaning_fee: 50,
    max_guests: 3,
    bedrooms: 1,
    beds: 2,
    baths: 1,
    amenities: JSON.stringify(['Wifi', 'Garden', 'Soaking tub', 'Kitchen', 'Self check-in']),
    images: img('kyoto-machiya'),
    rating: 4.97,
    review_count: 178,
    instant_book: 0,
  },
  {
    host_id: hostIds[2],
    title: 'Bo-Kaap Rowhouse with Rooftop View',
    description:
      'A candy-bright rowhouse in the historic Bo-Kaap, five minutes from Table Mountain cable car queues, with a rooftop terrace made for sundowners.',
    property_type: 'Entire home',
    city: 'Cape Town',
    country: 'South Africa',
    address: 'Wale Street',
    price_per_night: 96,
    cleaning_fee: 25,
    max_guests: 5,
    bedrooms: 2,
    beds: 3,
    baths: 2,
    amenities: JSON.stringify(['Wifi', 'Rooftop terrace', 'Mountain view', 'Pool access', 'Parking']),
    images: img('capetown-rowhouse'),
    rating: 4.85,
    review_count: 132,
    instant_book: 1,
  },
  {
    host_id: hostIds[3],
    title: 'Glass Cabin on the Lava Field',
    description:
      'A minimalist glass-walled cabin an hour from Reykjavik, built for aurora watching from bed. Wood stove, outdoor hot tub, total silence.',
    property_type: 'Cabin',
    city: 'Reykjavik',
    country: 'Iceland',
    address: 'Grindavíkurvegur',
    price_per_night: 175,
    cleaning_fee: 40,
    max_guests: 2,
    bedrooms: 1,
    beds: 1,
    baths: 1,
    amenities: JSON.stringify(['Wifi', 'Hot tub', 'Wood stove', 'Aurora views', 'Free parking']),
    images: img('reykjavik-cabin'),
    rating: 4.99,
    review_count: 96,
    instant_book: 1,
  },
  {
    host_id: hostIds[0],
    title: 'Brownstone Garden Suite, Fort Greene',
    description:
      'A quiet garden-level suite in a landmarked brownstone, ten minutes to the subway and surrounded by Fort Greene’s tree-lined blocks.',
    property_type: 'Guest suite',
    city: 'New York',
    country: 'United States',
    address: 'South Portland Ave',
    price_per_night: 145,
    cleaning_fee: 45,
    max_guests: 3,
    bedrooms: 1,
    beds: 2,
    baths: 1,
    amenities: JSON.stringify(['Wifi', 'Private garden', 'Kitchenette', 'Washer', 'Workspace']),
    images: img('brooklyn-suite'),
    rating: 4.78,
    review_count: 261,
    instant_book: 1,
  },
  {
    host_id: hostIds[1],
    title: 'Harbourfront Studio, Ortigia',
    description:
      'A whitewashed studio on the old harbour of Ortigia island, Siracusa. Fishing boats out the window, the market two streets back.',
    property_type: 'Studio',
    city: 'Syracuse',
    country: 'Italy',
    address: 'Ortigia',
    price_per_night: 88,
    cleaning_fee: 20,
    max_guests: 2,
    bedrooms: 1,
    beds: 1,
    baths: 1,
    amenities: JSON.stringify(['Wifi', 'Sea view', 'Kitchen', 'Air conditioning']),
    images: img('ortigia-studio'),
    rating: 4.9,
    review_count: 150,
    instant_book: 1,
  },
  {
    host_id: hostIds[2],
    title: 'Desert Modern Casita, Marfa',
    description:
      'A single-room adobe casita on the high desert plain outside Marfa, with a private fire pit and more stars than you have seen before.',
    property_type: 'Casita',
    city: 'Marfa',
    country: 'United States',
    address: 'Highway 90',
    price_per_night: 132,
    cleaning_fee: 30,
    max_guests: 2,
    bedrooms: 1,
    beds: 1,
    baths: 1,
    amenities: JSON.stringify(['Wifi', 'Fire pit', 'Desert views', 'Free parking', 'Self check-in']),
    images: img('marfa-casita'),
    rating: 4.88,
    review_count: 84,
    instant_book: 0,
  },
  {
    host_id: hostIds[3],
    title: 'Canal House Apartment, Jordaan',
    description:
      'A narrow 17th-century canal house apartment with steep original stairs, tall windows over the water, and bikes included.',
    property_type: 'Entire apartment',
    city: 'Amsterdam',
    country: 'Netherlands',
    address: 'Jordaan District',
    price_per_night: 158,
    cleaning_fee: 35,
    max_guests: 4,
    bedrooms: 2,
    beds: 2,
    baths: 1,
    amenities: JSON.stringify(['Wifi', 'Canal view', 'Bikes included', 'Kitchen', 'Washer']),
    images: img('amsterdam-canal'),
    rating: 4.83,
    review_count: 197,
    instant_book: 1,
  },
];

for (const l of listings) insertListing.run(l);

console.log(`Seeded ${hosts.length} hosts, 1 guest, and ${listings.length} listings.`);
console.log('Demo login -> guest@waypoint.test / password123 (guest)');
console.log('Demo login -> mara@waypoint.test / password123 (host)');
