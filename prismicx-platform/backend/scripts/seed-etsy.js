/**
 * Etsy Seller Platform — MongoDB Seed Script
 * Run with: node seed-etsy.js
 * Seeds all Etsy-specific collections with realistic demo data.
 */

const { MongoClient } = require('mongodb');
require('dotenv').config({ path: __dirname + '/../.env' });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.MONGODB_DB_NAME || 'prismicx_workflow_demo';

const now = () => new Date().toISOString();
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

const ORDERS = [
  { orderId: '#ETY-10043', customerName: 'Emma Watson', customerEmail: 'emma@example.com', items: '2', total: '$62.00', status: 'pending', orderDate: daysAgo(0), createdAt: daysAgo(0) },
  { orderId: '#ETY-10042', customerName: 'James Miller', customerEmail: 'james@example.com', items: '1', total: '$24.99', status: 'shipped', orderDate: daysAgo(0), createdAt: daysAgo(0) },
  { orderId: '#ETY-10041', customerName: 'Sarah Connor', customerEmail: 'sarah@example.com', items: '3', total: '$89.50', status: 'active', orderDate: daysAgo(1), createdAt: daysAgo(1) },
  { orderId: '#ETY-10040', customerName: 'Daniel Chen', customerEmail: 'daniel@example.com', items: '1', total: '$15.00', status: 'completed', orderDate: daysAgo(2), createdAt: daysAgo(2) },
  { orderId: '#ETY-10039', customerName: 'Karen Lopez', customerEmail: 'karen@example.com', items: '2', total: '$47.00', status: 'completed', orderDate: daysAgo(3), createdAt: daysAgo(3) },
  { orderId: '#ETY-10038', customerName: 'David Park', customerEmail: 'david@example.com', items: '1', total: '$22.00', status: 'pending', orderDate: daysAgo(4), createdAt: daysAgo(4) },
  { orderId: '#ETY-10037', customerName: 'Lucy Brown', customerEmail: 'lucy@example.com', items: '4', total: '$108.00', status: 'shipped', orderDate: daysAgo(5), createdAt: daysAgo(5) },
  { orderId: '#ETY-10036', customerName: 'Mark Taylor', customerEmail: 'mark@example.com', items: '1', total: '$36.00', status: 'completed', orderDate: daysAgo(6), createdAt: daysAgo(6) },
];

const LISTINGS = [
  { title: 'Handmade Soy Candle — Lavender', sku: 'CND-LAV-001', price: '$22.99', views: 5240, sales: 148, stock: '6', status: 'active', category: 'Home Décor', createdAt: daysAgo(120) },
  { title: 'Linen Tote Bag with Pocket', sku: 'BAG-LIN-001', price: '$38.00', views: 4100, sales: 97, stock: '8', status: 'active', category: 'Accessories', createdAt: daysAgo(90) },
  { title: 'Ceramic Pour-Over Coffee Mug', sku: 'MUG-CER-001', price: '$28.50', views: 3600, sales: 63, stock: '0', status: 'inactive', category: 'Home Décor', createdAt: daysAgo(60) },
  { title: 'Personalised Greeting Card Set', sku: 'CRD-PRS-001', price: '$12.00', views: 7800, sales: 210, stock: '50', status: 'active', category: 'Stationery', createdAt: daysAgo(180) },
  { title: 'Beeswax Wrap Set — 3 Pack', sku: 'BWX-SET-001', price: '$18.00', views: 2100, sales: 42, stock: '20', status: 'active', category: 'Home Décor', createdAt: daysAgo(30) },
  { title: 'Hand-stamped Silver Earrings', sku: 'EAR-SLV-001', price: '$44.00', views: 1800, sales: 38, stock: '12', status: 'active', category: 'Accessories', createdAt: daysAgo(45) },
];

const REVIEWS = [
  { customerName: 'Emma Watson', ratingValue: 5, rating: '⭐⭐⭐⭐⭐', comment: 'Absolutely beautiful candle! Smells amazing and arrived super fast.', listing: 'Handmade Soy Candle', status: 'active', date: daysAgo(0), createdAt: daysAgo(0) },
  { customerName: 'James Miller', ratingValue: 5, rating: '⭐⭐⭐⭐⭐', comment: 'Perfect gift, fast shipping and beautiful packaging!', listing: 'Linen Tote Bag', status: 'active', date: daysAgo(1), createdAt: daysAgo(1) },
  { customerName: 'Karen Lopez', ratingValue: 3, rating: '⭐⭐⭐', comment: 'Good product but took longer to arrive than expected.', listing: 'Ceramic Mug', status: 'pending', date: daysAgo(2), createdAt: daysAgo(2) },
  { customerName: 'David Park', ratingValue: 1, rating: '⭐', comment: 'Not as described in the listing.', listing: 'Greeting Cards', status: 'pending', date: daysAgo(3), createdAt: daysAgo(3) },
  { customerName: 'Lucy Brown', ratingValue: 5, rating: '⭐⭐⭐⭐⭐', comment: 'Lovely quality, exactly what I ordered!', listing: 'Beeswax Wrap Set', status: 'active', date: daysAgo(5), createdAt: daysAgo(5) },
  { customerName: 'Mark Taylor', ratingValue: 4, rating: '⭐⭐⭐⭐', comment: 'Great earrings, sturdy and beautiful. Fast delivery too.', listing: 'Silver Earrings', status: 'active', date: daysAgo(7), createdAt: daysAgo(7) },
];

const INVENTORY = [
  { sku: 'CND-LAV-001', listing: 'Lavender Candle', stock: 6, sold30d: 48, reorderPoint: 10, costPerUnit: '$4.20', createdAt: daysAgo(120) },
  { sku: 'BAG-LIN-001', listing: 'Linen Tote Bag', stock: 8, sold30d: 32, reorderPoint: 15, costPerUnit: '$9.50', createdAt: daysAgo(90) },
  { sku: 'MUG-CER-001', listing: 'Ceramic Mug', stock: 0, sold30d: 21, reorderPoint: 10, costPerUnit: '$6.80', createdAt: daysAgo(60) },
  { sku: 'CRD-PRS-001', listing: 'Personalised Cards', stock: 50, sold30d: 70, reorderPoint: 20, costPerUnit: '$1.20', createdAt: daysAgo(180) },
  { sku: 'BWX-SET-001', listing: 'Beeswax Wrap Set', stock: 20, sold30d: 14, reorderPoint: 15, costPerUnit: '$5.60', createdAt: daysAgo(30) },
  { sku: 'EAR-SLV-001', listing: 'Silver Earrings', stock: 12, sold30d: 12, reorderPoint: 10, costPerUnit: '$8.40', createdAt: daysAgo(45) },
];

const MARKETING = [
  { campaign: "Mother's Day Push", type: 'Etsy Ads', spend: '$320', revenue: '$1,640', roas: '5.1x', clicks: 2100, status: 'active', createdAt: daysAgo(7) },
  { campaign: 'Spring Collection', type: 'Etsy Ads', spend: '$280', revenue: '$1,120', roas: '4.0x', clicks: 1800, status: 'active', createdAt: daysAgo(14) },
  { campaign: 'WELCOME10 Coupon', type: 'Coupon', spend: '$0', revenue: '$480', roas: '∞', clicks: 340, status: 'active', createdAt: daysAgo(30) },
  { campaign: 'Winter Sale', type: 'Promotion', spend: '$240', revenue: '$900', roas: '3.8x', clicks: 1560, status: 'completed', createdAt: daysAgo(90) },
  { campaign: 'Candle Launch Blast', type: 'Etsy Ads', spend: '$180', revenue: '$860', roas: '4.8x', clicks: 1200, status: 'completed', createdAt: daysAgo(60) },
];

async function seed() {
  const client = new MongoClient(MONGODB_URI);
  try {
    await client.connect();
    console.log(`✅ Connected to MongoDB: ${DB_NAME}`);
    const db = client.db(DB_NAME);

    const collections = [
      { name: 'etsy_orders', data: ORDERS },
      { name: 'etsy_listings', data: LISTINGS },
      { name: 'etsy_reviews', data: REVIEWS },
      { name: 'etsy_inventory', data: INVENTORY },
      { name: 'etsy_marketing', data: MARKETING },
    ];

    for (const { name, data } of collections) {
      const col = db.collection(name);
      const existing = await col.countDocuments();
      if (existing > 0) {
        console.log(`⏭  ${name}: already has ${existing} docs, skipping.`);
        continue;
      }
      await col.insertMany(data);
      console.log(`🌱 ${name}: inserted ${data.length} documents.`);
    }

    // Create indexes for performance
    await db.collection('etsy_orders').createIndex({ status: 1 });
    await db.collection('etsy_orders').createIndex({ createdAt: -1 });
    await db.collection('etsy_listings').createIndex({ status: 1 });
    await db.collection('etsy_listings').createIndex({ sku: 1 });
    await db.collection('etsy_reviews').createIndex({ status: 1 });
    await db.collection('etsy_reviews').createIndex({ ratingValue: 1 });
    await db.collection('etsy_inventory').createIndex({ sku: 1 });
    await db.collection('etsy_marketing').createIndex({ status: 1 });

    console.log('\n✅ All Etsy collections seeded & indexed!');
    console.log('📦 Collections created:');
    collections.forEach(c => console.log(`   • ${c.name}`));
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seed();
