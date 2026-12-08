require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./src/models/Hub');
const Customer = require('./src/models/Customer');

const hubs = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Mumbai Gateway Hub',    city: 'Mumbai',    pincode: '400001', isOperational: true },
  { name: 'Delhi North Hub',       city: 'Delhi',     pincode: '110001', isOperational: false },
  { name: 'Bengaluru Tech Hub',    city: 'Bengaluru', pincode: '560001', isOperational: true },
  { name: 'Chennai Port Hub',      city: 'Chennai',   pincode: '600001', isOperational: true },
  { name: 'Hyderabad Metro Hub',   city: 'Hyderabad', pincode: '500001', isOperational: true },
  { name: 'Kolkata East Hub',      city: 'Kolkata',   pincode: '700001', isOperational: true },
  { name: 'Pune Express Hub',      city: 'Pune',      pincode: '411001', isOperational: true },
  { name: 'Surat Textile Hub',     city: 'Surat',     pincode: '395003', isOperational: true },
  { name: 'Jaipur Heritage Hub',   city: 'Jaipur',    pincode: '302001', isOperational: true },
  { name: 'Kochi Coastal Hub',     city: 'Kochi',     pincode: '682001', isOperational: true },
  { name: 'Lucknow Central Hub',   city: 'Lucknow',   pincode: '226001', isOperational: true },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Upserts make seed safe to run again; existing customer parcels are never disturbed.
  await Promise.all(hubs.map((hub) => Hub.findOneAndUpdate(
    { pincode: hub.pincode },
    { $set: hub },
    { upsert: true, new: true, runValidators: true },
  )));
  console.log(`✓ Added or updated ${hubs.length} hubs`);

  const agentHash = await bcrypt.hash('agent123', 10);
  await Customer.findOneAndUpdate(
    { email: 'agent@swiftparcel.com' },
    { $set: { name: 'Delivery Agent', email: 'agent@swiftparcel.com', password: agentHash, phone: '9000000001', role: 'agent' } },
    { upsert: true, new: true, runValidators: true },
  );
  console.log('✓ Agent: agent@swiftparcel.com / agent123');

  console.log('Seed complete ✓');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
