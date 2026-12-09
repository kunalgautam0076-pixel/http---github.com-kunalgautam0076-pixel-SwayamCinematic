import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Package from '../models/Package.js';
import PortfolioItem from '../models/PortfolioItem.js';
import Testimonial from '../models/Testimonial.js';
import JournalPost from '../models/JournalPost.js';
import ClientGallery from '../models/ClientGallery.js';

const seed = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Package.deleteMany({}),
    PortfolioItem.deleteMany({}),
    Testimonial.deleteMany({}),
    JournalPost.deleteMany({}),
    ClientGallery.deleteMany({}),
  ]);

  await User.create({
    name: 'Swayam Studio Admin',
    email: process.env.ADMIN_DEFAULT_EMAIL || 'admin@swayamcinematic.com',
    phone: '8055378220',
    password: process.env.ADMIN_DEFAULT_PASSWORD || 'ChangeMe@12345',
    role: 'admin',
  });

  await Package.insertMany([
    {
      name: 'Essential Editorial',
      tier: 'Essential',
      category: 'Portraits',
      price: 25000,
      durationHours: 4,
      description: 'Refined portrait or intimate ceremony coverage with curated color grading.',
      deliverables: ['150+ High-Res Edited Photos', 'Online Proofing Gallery', '7-Day Delivery'],
      popular: false,
    },
    {
      name: 'Signature Wedding Film & Stills',
      tier: 'Signature',
      category: 'Weddings',
      price: 85000,
      durationHours: 12,
      description: 'Our most requested full-day wedding photography and 4K cinematic highlight film.',
      deliverables: [
        '600+ Curated Stills',
        '5-Minute 4K Cinematic Highlight Film',
        '2 Photographers + 1 Cinematographer',
        'Private Client Proofing Portal',
      ],
      popular: true,
    },
    {
      name: 'Luxury Destination Couture',
      tier: 'Luxury',
      category: 'Weddings',
      price: 165000,
      durationHours: 24,
      description: 'Multi-day editorial storytelling with drone aerials, fine-art album, and express teasers.',
      deliverables: [
        '1,200+ Editorial Stills',
        'Full Feature Film + 60s Reel Teaser (48h)',
        '4K Drone Aerial Coverage',
        'Handcrafted Linen Layflat Album',
      ],
      popular: false,
    },
  ]);

  await PortfolioItem.insertMany([
    {
      title: 'Golden Hour Vows',
      category: 'Weddings',
      location: 'Udaipur, Rajasthan',
      featured: true,
      tags: ['wedding', 'golden hour', 'editorial'],
      imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85',
      thumbnailUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80',
      publicId: 'seed_wedding_1',
    },
    {
      title: 'Monochrome Studio Muse',
      category: 'Portraits',
      location: 'Mumbai Studio',
      featured: true,
      tags: ['portrait', 'monochrome', 'fashion'],
      imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1400&q=85',
      thumbnailUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
      publicId: 'seed_portrait_1',
    },
    {
      title: 'Luxury Fragrance Campaign',
      category: 'Commercial',
      location: 'Pune',
      featured: true,
      tags: ['commercial', 'product', 'luxury'],
      imageUrl: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1400&q=85',
      thumbnailUrl: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=600&q=80',
      publicId: 'seed_commercial_1',
    },
    {
      title: 'Royal Reception Entrance',
      category: 'Events',
      location: 'Hyderabad',
      featured: true,
      tags: ['events', 'reception', 'cinematic'],
      imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=85',
      thumbnailUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=600&q=80',
      publicId: 'seed_event_1',
    },
  ]);

  await Testimonial.insertMany([
    {
      clientName: 'Aarav & Meera Kulkarni',
      eventType: 'Luxury Wedding Film & Stills',
      rating: 5,
      quote: 'Swayam Cinematic turned our wedding into a timeless editorial film. Every frame felt effortless and deeply emotional.',
    },
    {
      clientName: 'Rohan Deshmukh',
      eventType: 'Commercial Brand Campaign',
      rating: 5,
      quote: 'Sharp direction, studio-grade lighting, and fast turnaround. Our campaign visuals outperformed every previous launch.',
    },
  ]);

  await JournalPost.create({
    title: 'How to Plan Golden Hour Portraits for Your Wedding Timeline',
    slug: 'plan-golden-hour-portraits-wedding-timeline',
    excerpt: 'Lighting transforms good photographs into heirloom art. Here is how to carve out 35 minutes of magic.',
    content:
      'Golden hour occurs during the final 45 minutes before sunset. By scheduling your couple portraits right before dusk, directional warm light flatters skin tones and adds natural cinematic depth without harsh shadows.',
    coverImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    category: 'Planning Tips',
  });

  await ClientGallery.create({
    title: 'Aarav & Meera Wedding Proofs',
    slug: 'aarav-meera-2026',
    clientName: 'Aarav & Meera',
    clientEmail: 'client@example.com',
    pinHash: await bcrypt.hash('2026', 10),
    downloadUnlocked: false,
    coverImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80',
    photos: [
      {
        publicId: 'seed_proof_1',
        watermarkedUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
        originalUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=95',
        thumbnailUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80',
        filename: 'SC-001.jpg',
      },
    ],
  });

  console.log('Seed complete! Demo Client Gallery: /gallery/aarav-meera-2026 (PIN: 2026)');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});