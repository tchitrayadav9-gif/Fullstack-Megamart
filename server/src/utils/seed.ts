import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import User from '../models/User';
import Product from '../models/Product';
import Order from '../models/Order';
import { LocalDB } from './localDb';

dotenv.config({ path: path.join(__dirname, '../../.env') });

const seedProducts = [
  // 1. Electronics
  {
    name: 'iPhone 15 Pro Max (256GB, Titanium Black)',
    price: 1199,
    discount: 5,
    description: 'The iPhone 15 Pro Max features a strong and light aerospace-grade titanium design, a powerful A17 Pro chip, a customizable Action button, and the most powerful iPhone camera system ever.',
    brand: 'Apple',
    category: 'Electronics',
    subcategory: 'Mobiles',
    images: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=600&q=80'
    ],
    stock: 25,
    specifications: {
      'Screen Size': '6.7 inches',
      'Storage': '256GB',
      'Processor': 'A17 Pro',
      'RAM': '8GB'
    },
    reviews: [
      { name: 'John Doe', rating: 5, comment: 'Phenomenal performance and battery life. Camera is insane!' },
      { name: 'Sarah Lee', rating: 4, comment: 'Great phone, but titanium edges attract some fingerprints.' }
    ]
  },
  {
    name: 'MacBook Pro 16" (M3 Max, 36GB RAM, 1TB SSD)',
    price: 3499,
    discount: 8,
    description: 'The MacBook Pro 16-inch blasts forward with M3 Max, an outrageously advanced chip that brings massive performance for the most demanding workflows.',
    brand: 'Apple',
    category: 'Electronics',
    subcategory: 'Laptops',
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1496181130204-755241544e35?auto=format&fit=crop&w=600&q=80'
    ],
    stock: 12,
    specifications: {
      'Screen Size': '16.2 inches',
      'RAM': '36GB Unified',
      'Processor': 'M3 Max 14-Core',
      'Storage': '1TB SSD'
    },
    reviews: [
      { name: 'David K.', rating: 5, comment: 'A compilation monster. Compiles my Rust projects in seconds!' }
    ]
  },
  {
    name: 'ActiveWatch Elite GPS + Cellular',
    price: 399,
    discount: 10,
    description: 'Track your workouts, answer calls, check your heart health, and monitor your sleep with this sleek, full-day battery life smartwatch.',
    brand: 'Fitbit',
    category: 'Electronics',
    subcategory: 'Smart Watches',
    images: [
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?auto=format&fit=crop&w=600&q=80'
    ],
    stock: 50,
    specifications: {
      'Battery Life': 'Up to 7 Days',
      'Water Resistance': '50m Swimproof',
      'Connectivity': 'Bluetooth, LTE'
    },
    reviews: []
  },
  // 2. Fashion
  {
    name: 'Premium Leather Biker Jacket',
    price: 180,
    discount: 20,
    description: 'Crafted from soft, supple 100% lambskin leather. This classic biker jacket features asymmetrical zippers, lapels, and custom metal hardware.',
    brand: 'Zara',
    category: 'Fashion',
    subcategory: "Men's Wear",
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=600&q=80'
    ],
    stock: 15,
    specifications: {
      'Material': '100% Lambskin Leather',
      'Color': 'Black',
      'Fit': 'Slim Fit'
    },
    reviews: [
      { name: 'Adam W.', rating: 5, comment: 'Incredible leather quality. Fits perfectly!' }
    ]
  },
  {
    name: 'AirMax Retro Run Sneakers',
    price: 150,
    discount: 15,
    description: 'Step into classic style and legendary comfort. Features premium mesh paneling, durable synthetic overlays, and transparent Air sole units.',
    brand: 'Nike',
    category: 'Fashion',
    subcategory: 'Shoes',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=600&q=80'
    ],
    stock: 40,
    specifications: {
      'Size': '10 US',
      'Weight': '320g',
      'Sole': 'Rubber Grip Air'
    },
    reviews: [
      { name: 'Mike T.', rating: 4, comment: 'Very comfortable running shoes, highly recommend.' }
    ]
  },
  // 3. Home & Furniture
  {
    name: 'Scandinavian Minimalist Sofa (3-Seater)',
    price: 899,
    discount: 12,
    description: 'A contemporary 3-seater sofa styled with solid oak tapered legs and durable textured linen fabric upholstery. Perfect for modern living rooms.',
    brand: 'IKEA',
    category: 'Home & Furniture',
    subcategory: 'Sofas',
    images: [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1484101403633-562f891dc89a?auto=format&fit=crop&w=600&q=80'
    ],
    stock: 8,
    specifications: {
      'Dimensions': '210cm x 85cm x 75cm',
      'Material': 'Oak Legs & Linen Fabric',
      'Color': 'Forest Green'
    },
    reviews: []
  },
  {
    name: 'Solid Walnut Dining Table',
    price: 650,
    discount: 10,
    description: 'Handcrafted dining table made of real solid walnut wood panels. Comfortably seats up to 6 people.',
    brand: 'West Elm',
    category: 'Home & Furniture',
    subcategory: 'Tables',
    images: [
      'https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=600&q=80'
    ],
    stock: 5,
    specifications: {
      'Material': 'Solid Walnut',
      'Capacity': '6 Persons',
      'Finish': 'Clear Matte Varnish'
    },
    reviews: []
  },
  // 4. Grocery
  {
    name: 'Organic Fresh Fruit Basket',
    price: 25,
    discount: 0,
    description: 'A healthy selection of fresh organic fruits: apples, bananas, grapes, oranges, and strawberries, handpicked from organic farms.',
    brand: 'DailyFresh',
    category: 'Grocery',
    subcategory: 'Fruits',
    images: [
      'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1610832958506-ee56336191d1?auto=format&fit=crop&w=600&q=80'
    ],
    stock: 100,
    specifications: {
      'Weight': '2.5 kg',
      'Source': '100% Certified Organic Farms',
      'Shelf Life': '5-7 Days'
    },
    reviews: [
      { name: 'Clara M.', rating: 5, comment: 'So sweet and fresh!' }
    ]
  },
  // 5. Beauty & Personal Care
  {
    name: 'Hydrating Glow Serum 50ml',
    price: 45,
    discount: 15,
    description: 'Infused with Hyaluronic Acid and Niacinamide to restore moisture, soothe irritation, and provide an all-day glowing skin barrier.',
    brand: 'Loreal',
    category: 'Beauty & Personal Care',
    subcategory: 'Skincare',
    images: [
      'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80'
    ],
    stock: 80,
    specifications: {
      'Volume': '50ml',
      'Skin Type': 'All Skin Types',
      'Cruelty-Free': 'Yes'
    },
    reviews: []
  },
  // 6. Sports & Fitness
  {
    name: 'Cast Iron Adjustable Dumbbells (Pair, 24kg)',
    price: 199,
    discount: 10,
    description: 'Easily adjust the weight selector dial from 2.5kg to 24kg. Replaces 15 individual dumbbell pairs in one compact steel tray.',
    brand: 'PowerBlock',
    category: 'Sports & Fitness',
    subcategory: 'Dumbbells',
    images: [
      'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80'
    ],
    stock: 30,
    specifications: {
      'Weight Range': '2.5kg to 24kg per dumbbell',
      'Material': 'Heavy-duty steel plates',
      'Handle': 'Textured steel grip'
    },
    reviews: [
      { name: 'Alex H.', rating: 5, comment: 'Perfect space saver for home gym setups!' }
    ]
  },
  // 7. Books & Education
  {
    name: 'TypeScript Design Patterns',
    price: 39,
    discount: 5,
    description: 'Master advanced architectural design patterns in TypeScript to build scalable, robust, and clean frontend/backend projects.',
    brand: 'OReilly',
    category: 'Books & Education',
    subcategory: 'Programming Books',
    images: [
      'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80'
    ],
    stock: 150,
    specifications: {
      'Pages': '420',
      'Author': 'Devon C. Smith',
      'Publish Date': 'Jan 2024'
    },
    reviews: []
  },
  // 8. Toys & Kids
  {
    name: 'Smart Robotic Coding Kit',
    price: 110,
    discount: 10,
    description: 'An interactive modular robot car that kids can assemble and code. Learns basic programming concepts through drag-and-drop interfaces.',
    brand: 'Lego',
    category: 'Toys & Kids',
    subcategory: 'Games',
    images: [
      'https://images.unsplash.com/photo-1539627831859-a911cf04d3cd?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1566577134770-3d85bb3a9cc4?auto=format&fit=crop&w=600&q=80'
    ],
    stock: 45,
    specifications: {
      'Age': '8+ Years',
      'Battery': 'Rechargeable USB',
      'App Support': 'Android & iOS'
    },
    reviews: []
  },
  // 9. Kitchen Appliances
  {
    name: '1200W Professional Nutrient Blender',
    price: 125,
    discount: 12,
    description: 'High-speed professional blender featuring high-impact extraction blades to crush ice, pulverize seeds, and blend smoothies in seconds.',
    brand: 'Ninja',
    category: 'Kitchen Appliances',
    subcategory: 'Blender',
    images: [
      'https://images.unsplash.com/photo-1578643463396-0997cb5328c1?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1517256064527-09c53b2d0bc6?auto=format&fit=crop&w=600&q=80'
    ],
    stock: 35,
    specifications: {
      'Power': '1200 Watts',
      'Jar Capacity': '2.1 Liters',
      'Speeds': '3 speeds + Pulse'
    },
    reviews: [
      { name: 'Mary R.', rating: 5, comment: 'Makes smoothest green shakes ever. Blends anything!' }
    ]
  },
  // 10. Automotive
  {
    name: 'Carbon Fiber Aerodynamic Bike Helmet',
    price: 85,
    discount: 15,
    description: 'High-safety carbon reinforced helmet featuring dynamic channel cooling air vents and integrated red LED safety rear lights.',
    brand: 'Giro',
    category: 'Automotive',
    subcategory: 'Helmets',
    images: [
      'https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1582231374162-62287f34c22b?auto=format&fit=crop&w=600&q=80'
    ],
    stock: 22,
    specifications: {
      'Material': 'EPS Foam + Carbon Shell',
      'Weight': '290g',
      'Certification': 'CPSC Safety Standard'
    },
    reviews: []
  }
];

const seedDB = async () => {
  console.log('🌱 Seeding database...');

  // Reset database arrays in local JSON DB fallback
  console.log('🧹 Clearing local JSON database...');
  LocalDB.setCollection('users', []);
  LocalDB.setCollection('products', []);
  LocalDB.setCollection('orders', []);

  // Hash password for default users
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);

  const seedUsers = [
    {
      name: 'System Admin',
      email: 'admin@megamart.com',
      password: hashedPassword,
      role: 'admin',
      addresses: [
        {
          street: '100 Admin HQ Way',
          city: 'Tech City',
          state: 'California',
          zip: '90001',
          country: 'United States'
        }
      ],
      wishlist: []
    },
    {
      name: 'Verified Seller',
      email: 'seller@megamart.com',
      password: hashedPassword,
      role: 'seller',
      addresses: [
        {
          street: '202 Merchant Hub Road',
          city: 'Trade Center',
          state: 'California',
          zip: '94000',
          country: 'United States'
        }
      ],
      wishlist: []
    },
    {
      name: 'Regular Customer',
      email: 'customer@megamart.com',
      password: hashedPassword,
      role: 'customer',
      addresses: [
        {
          street: '456 Sweet Home Ave',
          city: 'Sunnyvale',
          state: 'California',
          zip: '94086',
          country: 'United States'
        }
      ],
      wishlist: []
    }
  ];

  // Seed local DB fallback
  const createdLocalUsers: any[] = [];
  seedUsers.forEach((user) => {
    createdLocalUsers.push(LocalDB.insert('users', user));
  });

  const sellerUserLocal = createdLocalUsers.find((u) => u.role === 'seller');
  const seededLocalProducts = seedProducts.map((p) => {
    return LocalDB.insert('products', {
      ...p,
      seller: sellerUserLocal._id
    });
  });

  console.log(`✅ Seeded local JSON DB: ${createdLocalUsers.length} Users, ${seededLocalProducts.length} Products`);

  // Seed MongoDB if URI is configured
  if (process.env.MONGODB_URI) {
    try {
      console.log('🔌 Connecting to MongoDB Atlas for seeding...');
      await mongoose.connect(process.env.MONGODB_URI);

      console.log('🧹 Clearing MongoDB collections...');
      await User.deleteMany({});
      await Product.deleteMany({});
      await Order.deleteMany({});

      const createdMongoUsers = await User.insertMany(seedUsers);
      const sellerUserMongo = createdMongoUsers.find((u) => u.role === 'seller');

      const productsWithSeller = seedProducts.map((p) => {
        return {
          ...p,
          seller: sellerUserMongo?._id
        };
      });

      const createdMongoProducts = await Product.insertMany(productsWithSeller);
      console.log(`✅ Seeded MongoDB: ${createdMongoUsers.length} Users, ${createdMongoProducts.length} Products`);

      await mongoose.disconnect();
    } catch (err: any) {
      console.warn(`⚠️ Failed seeding MongoDB (likely invalid URI/offline): ${err.message}`);
    }
  }

  console.log('🎉 Seeding successfully completed!');
  process.exit(0);
};

seedDB();
