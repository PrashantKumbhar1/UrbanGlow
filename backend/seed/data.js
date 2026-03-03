/* ============================================================
   URBANGLOW — Database Seed Script
   Run: node seed/data.js
   ============================================================ */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const Appointment = require('../models/Appointment');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/urbanglow';

const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✦ Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Course.deleteMany({});
    await Appointment.deleteMany({});
    console.log('✦ Cleared existing data');

    // ====== SEED USERS ======
    const users = await User.create([
      {
        name: 'Admin URBANGLOW',
        email: 'admin@urbanglow.in',
        phone: '9876543210',
        password: 'admin@123',
        role: 'admin',
      },
      {
        name: 'Priya Sharma',
        email: 'priya@urbanglow.in',
        phone: '9876543211',
        password: 'stylist@123',
        role: 'stylist',
      },
      {
        name: 'Arjun Mehta',
        email: 'arjun@urbanglow.in',
        phone: '9876543212',
        password: 'stylist@123',
        role: 'stylist',
      },
      {
        name: 'Nisha Kapoor',
        email: 'nisha@urbanglow.in',
        phone: '9876543213',
        password: 'stylist@123',
        role: 'stylist',
      },
      {
        name: 'Rahul Verma',
        email: 'rahul@urbanglow.in',
        phone: '9876543214',
        password: 'stylist@123',
        role: 'stylist',
      },
      {
        name: 'Demo Client',
        email: 'client@example.com',
        phone: '9876543215',
        password: 'client@123',
        role: 'client',
        membership: {
          type: 'gold',
          startDate: new Date(),
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          isActive: true,
        },
      },
    ]);
    console.log(`✦ Seeded ${users.length} users`);

    // ====== SEED COURSES ======
    const courses = await Course.create([
      {
        name: 'Foundation Course',
        level: 'beginner',
        description:
          'Perfect for aspiring stylists. Learn the fundamentals of hairdressing from industry experts.',
        duration: '3 Months',
        price: 45000,
        totalSeats: 15,
        enrolledCount: 9,
        curriculum: [
          {
            module: 'Hair Fundamentals',
            topics: ['Hair biology', 'Tool identification', 'Sectioning basics'],
            duration: '2 weeks',
          },
          {
            module: 'Basic Cutting',
            topics: ['Bob cuts', 'Layer cuts', 'Graduation technique'],
            duration: '4 weeks',
          },
          {
            module: 'Blow Dry & Styling',
            topics: ['Round brush technique', 'Flat iron', 'Curling'],
            duration: '3 weeks',
          },
          {
            module: 'Colour Introduction',
            topics: ['Colour wheel', 'Application basics', 'Foiling'],
            duration: '3 weeks',
          },
        ],
        trainers: [
          {
            name: 'Anita Shetty',
            role: 'Head Trainer',
            experience: '18 Years',
            certifications: ["L'Oréal Professional"],
          },
        ],
        features: [
          'Certificate of Completion',
          '20+ Live Models',
          'Product Kit Included',
          'Flexible Timings',
        ],
        batch: {
          startDate: new Date('2024-03-01'),
          schedule: 'Mon-Fri, 10:00 AM - 1:00 PM',
        },
        isActive: true,
      },
      {
        name: 'Advanced Diploma',
        level: 'professional',
        description:
          'Comprehensive professional diploma covering advanced cutting, colouring, and salon management.',
        duration: '6 Months',
        price: 85000,
        totalSeats: 10,
        enrolledCount: 6,
        curriculum: [
          {
            module: 'Advanced Cutting',
            topics: ['Disconnected layers', 'Razor techniques', 'Texturizing'],
            duration: '4 weeks',
          },
          {
            module: 'Global Colouring',
            topics: ['Balayage', 'Ombré', 'Colour correction'],
            duration: '6 weeks',
          },
          {
            module: 'Chemical Treatments',
            topics: ['Keratin', 'Smoothening', 'Perming'],
            duration: '4 weeks',
          },
          {
            module: 'Bridal & Occasion',
            topics: ['Updos', 'Braiding', 'Bridal consultation'],
            duration: '4 weeks',
          },
          {
            module: 'Business Management',
            topics: ['Pricing strategy', 'Client retention', 'Social media'],
            duration: '4 weeks',
          },
        ],
        trainers: [
          {
            name: 'Vikram Khanna',
            role: 'Creative Director',
            experience: '20 Years',
            certifications: ['Vidal Sassoon Academy'],
          },
          {
            name: 'Anita Shetty',
            role: 'Head Trainer',
            experience: '18 Years',
            certifications: ["L'Oréal Professional"],
          },
        ],
        features: [
          'Professional Diploma',
          '50+ Live Models',
          'Internship Placement',
          'Premium Product Kit',
          'Portfolio Photoshoot',
        ],
        batch: {
          startDate: new Date('2024-03-01'),
          schedule: 'Mon-Sat, 10:00 AM - 4:00 PM',
        },
        isActive: true,
      },
      {
        name: 'Master Stylist Program',
        level: 'masterclass',
        description:
          'Elite 12-month program for those who want to become industry leaders with guaranteed placement.',
        duration: '12 Months',
        price: 150000,
        totalSeats: 8,
        enrolledCount: 6,
        curriculum: [
          {
            module: 'Everything in Advanced',
            topics: ['Complete recap', 'Skill assessment'],
            duration: '2 weeks',
          },
          {
            module: 'Editorial Styling',
            topics: ['Fashion week prep', 'Magazine shoots', 'Creative direction'],
            duration: '6 weeks',
          },
          {
            module: 'Hair Extensions',
            topics: ['Tape-in', 'Fusion', 'Micro-link'],
            duration: '4 weeks',
          },
          {
            module: 'International Techniques',
            topics: ['Japanese straightening', 'French colouring', 'Korean styling'],
            duration: '6 weeks',
          },
          {
            module: 'Brand Building',
            topics: ['Personal branding', 'Instagram growth', 'Content creation'],
            duration: '4 weeks',
          },
          {
            module: 'Internship',
            topics: ['Real salon environment', 'Client handling', 'Performance review'],
            duration: '12 weeks',
          },
        ],
        trainers: [
          {
            name: 'Vikram Khanna',
            role: 'Creative Director',
            experience: '20 Years',
            certifications: ['Vidal Sassoon Academy'],
          },
          {
            name: 'Meera Rajput',
            role: 'Colour Expert',
            experience: '14 Years',
            certifications: ['Wella Master Colourist'],
          },
        ],
        features: [
          'Master Stylist Certification',
          '100+ Live Models',
          'Guaranteed Job Placement',
          'International Guest Masterclasses',
          'Complete Professional Kit',
          'Portfolio & Branding Package',
        ],
        batch: {
          startDate: new Date('2024-02-15'),
          schedule: 'Mon-Sat, 9:00 AM - 5:00 PM',
        },
        isActive: true,
      },
    ]);
    console.log(`✦ Seeded ${courses.length} courses`);

    // ====== SEED SAMPLE APPOINTMENTS ======
    const appointments = await Appointment.create([
      {
        client: { name: 'Aisha Khan', phone: '9988776655', email: 'aisha@email.com' },
        service: { name: 'Luxury Colouring', price: 4000, duration: 180 },
        stylist: { name: 'Priya Sharma' },
        schedule: {
          date: new Date(Date.now() + 86400000),
          time: '11:00 AM',
        },
        status: 'confirmed',
      },
      {
        client: { name: 'Ravi Patel', phone: '9988776644', email: 'ravi@email.com' },
        service: { name: "Men's Grooming", price: 1200, duration: 60 },
        stylist: { name: 'Rahul Verma' },
        schedule: {
          date: new Date(Date.now() + 86400000),
          time: '02:00 PM',
        },
        status: 'confirmed',
      },
      {
        client: { name: 'Sneha Gupta', phone: '9988776633' },
        service: { name: 'Keratin Treatment', price: 6000, duration: 240 },
        stylist: { name: 'Nisha Kapoor' },
        schedule: {
          date: new Date(Date.now() + 172800000),
          time: '10:00 AM',
        },
        status: 'pending',
      },
    ]);
    console.log(`✦ Seeded ${appointments.length} sample appointments`);

    console.log('\n✦ Database seeding completed successfully!\n');
    console.log('  Admin login:  admin@urbanglow.in / admin@123');
    console.log('  Client login: client@example.com / client@123\n');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();