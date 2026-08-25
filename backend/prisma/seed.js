import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const prisma = new PrismaClient();
const SALT_ROUNDS = 10;

// Every name below is deliberately 20 characters or longer so the seed data
// itself satisfies the same validation rule the forms enforce.

const ADMIN = {
  name: 'Arvind Krishnamurthy Iyer',
  email: 'admin@storerate.com',
  password: 'Admin@1234',
  address: '14 Residency Road, Ashok Nagar, Bengaluru, Karnataka 560025',
};

const OWNERS = [
  {
    name: 'Rajesh Kumar Ramachandran',
    email: 'rajesh.owner@storerate.com',
    address: '221 Anna Salai, Thousand Lights, Chennai, Tamil Nadu 600006',
    store: {
      name: 'Sunrise Organic Grocers',
      email: 'contact@sunriseorganic.com',
      address: '18 Gandhi Bazaar Main Road, Basavanagudi, Bengaluru, Karnataka 560004',
    },
  },
  {
    name: 'Priya Lakshmi Narayanan',
    email: 'priya.owner@storerate.com',
    address: '77 Banjara Hills Road No 12, Hyderabad, Telangana 500034',
    store: {
      name: 'Metropolitan Book House',
      email: 'hello@metrobookhouse.com',
      address: '5 Park Street, Taltala, Kolkata, West Bengal 700016',
    },
  },
  {
    name: 'Mohammed Ashfaq Qureshi',
    email: 'ashfaq.owner@storerate.com',
    address: '32 Linking Road, Bandra West, Mumbai, Maharashtra 400050',
    store: {
      name: 'Silverline Electronics Hub',
      email: 'support@silverlineelec.com',
      address: '104 Nehru Place District Centre, New Delhi, Delhi 110019',
    },
  },
  {
    name: 'Deepika Venkataraman Rao',
    email: 'deepika.owner@storerate.com',
    address: '9 Jubilee Hills Check Post, Hyderabad, Telangana 500033',
    store: {
      name: 'Greenleaf Pharmacy Center',
      email: 'care@greenleafpharma.com',
      address: '61 FC Road, Shivajinagar, Pune, Maharashtra 411005',
    },
  },
  {
    // Intentionally has no store, so the Add Store form always has at least
    // one selectable owner for a live demo.
    name: 'Farhan Abdul Rahman Sheikh',
    email: 'farhan.owner@storerate.com',
    address: '45 MG Road, Camp Area, Pune, Maharashtra 411001',
    store: null,
  },
];

const NORMAL_USERS = [
  {
    name: 'Ananya Subramaniam Nair',
    email: 'ananya@example.com',
    address: '12 Marine Drive, Ernakulam, Kochi, Kerala 682031',
  },
  {
    name: 'Vikram Aditya Chauhan',
    email: 'vikram@example.com',
    address: '88 Civil Lines, Jaipur, Rajasthan 302006',
  },
  {
    name: 'Sneha Balasubramanian',
    email: 'sneha@example.com',
    address: '3 Adyar Bridge Road, Adyar, Chennai, Tamil Nadu 600020',
  },
  {
    name: 'Karthik Raghavendra Rao',
    email: 'karthik@example.com',
    address: '27 Koramangala 5th Block, Bengaluru, Karnataka 560095',
  },
  {
    name: 'Meera Chandrashekaran',
    email: 'meera@example.com',
    address: '56 Salt Lake Sector V, Kolkata, West Bengal 700091',
  },
  {
    name: 'Aditya Vishwanathan Menon',
    email: 'aditya@example.com',
    address: '19 Vasant Kunj Enclave, New Delhi, Delhi 110070',
  },
];

// Rating matrix, indexed [storeIndex][userIndex]. null means no rating.
// Chosen so the four store averages all differ, which makes sorting by rating
// visibly correct during the walkthrough.
const RATINGS = [
  [5, 4, 5, 4, 3, 5], // Sunrise Organic Grocers    -> 4.3
  [4, 3, 4, 5, null, null], // Metropolitan Book House    -> 4.0
  [3, 2, 4, null, 3, 2], // Silverline Electronics Hub -> 2.8
  [null, 5, null, 5, null, 4], // Greenleaf Pharmacy Center  -> 4.7
];

const OWNER_PASSWORD = 'Owner@1234';
const USER_PASSWORD = 'User@1234';

async function main() {
  console.log('Seeding database...');

  // Order matters: ratings reference users and stores, stores reference users.
  await prisma.rating.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();
  console.log('  cleared existing rows');

  const adminHash = await bcrypt.hash(ADMIN.password, SALT_ROUNDS);
  const ownerHash = await bcrypt.hash(OWNER_PASSWORD, SALT_ROUNDS);
  const userHash = await bcrypt.hash(USER_PASSWORD, SALT_ROUNDS);

  await prisma.user.create({
    data: {
      name: ADMIN.name,
      email: ADMIN.email,
      address: ADMIN.address,
      password: adminHash,
      role: 'ADMIN',
    },
  });
  console.log('  created 1 admin');

  const createdStores = [];
  for (const owner of OWNERS) {
    const user = await prisma.user.create({
      data: {
        name: owner.name,
        email: owner.email,
        address: owner.address,
        password: ownerHash,
        role: 'STORE_OWNER',
      },
    });

    if (owner.store) {
      const store = await prisma.store.create({
        data: { ...owner.store, ownerId: user.id },
      });
      createdStores.push(store);
    }
  }
  console.log(`  created ${OWNERS.length} store owners and ${createdStores.length} stores`);

  const createdUsers = [];
  for (const u of NORMAL_USERS) {
    createdUsers.push(
      await prisma.user.create({
        data: { ...u, password: userHash, role: 'NORMAL_USER' },
      })
    );
  }
  console.log(`  created ${createdUsers.length} normal users`);

  let ratingCount = 0;
  for (let s = 0; s < createdStores.length; s += 1) {
    for (let u = 0; u < createdUsers.length; u += 1) {
      const value = RATINGS[s]?.[u];
      if (!value) continue;
      await prisma.rating.create({
        data: { value, storeId: createdStores[s].id, userId: createdUsers[u].id },
      });
      ratingCount += 1;
    }
  }
  console.log(`  created ${ratingCount} ratings`);

  console.log('\nSeed complete. Login credentials:');
  console.log(`  Admin        ${ADMIN.email} / ${ADMIN.password}`);
  console.log(`  Store owner  ${OWNERS[0].email} / ${OWNER_PASSWORD}`);
  console.log(`  Normal user  ${NORMAL_USERS[0].email} / ${USER_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
