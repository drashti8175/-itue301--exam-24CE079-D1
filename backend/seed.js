require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Hub = require('./src/models/Hub');
const Customer = require('./src/models/Customer');

const hubs = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Mumbai Gateway Hub',    city: 'Mumbai',    pincode: '400001', isOperational: true },
  { name: 'Delhi North Hub',       city: 'Delhi',     pincode: '110001', isOperational: false },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await Hub.deleteMany({});
  await Hub.insertMany(hubs);
  console.log(`✓ Seeded ${hubs.length} hubs`);

  await Customer.deleteMany({ email: 'agent@swiftparcel.com' });

  const agentHash = await bcrypt.hash('agent123', 10);
  await Customer.create({
    name: 'Delivery Agent', email: 'agent@swiftparcel.com',
    password: agentHash, phone: '9000000001', role: 'agent',
  });
  console.log('✓ Agent: agent@swiftparcel.com / agent123');

  console.log('Seed complete ✓');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
