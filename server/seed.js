import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Temple from './models/Temple.js';
import DarshanService from './models/DarshanService.js';
import Booking from './models/Booking.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const loadBackdropImage = (filename, fallbackSvg) => {
  const candidates = [
    path.join('S:\\pic', filename),
    path.join(__dirname, 'uploads', filename)
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      return {
        data: fs.readFileSync(filePath),
        contentType: 'image/jpeg'
      };
    }
  }
  return null;
};

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      Booking.deleteMany({}),
      DarshanService.deleteMany({}),
      Temple.deleteMany({}),
      User.deleteMany({})
    ]);

    const admin = await User.create({
      name: 'Platform Administrator',
      email: 'admin@darshanease.com',
      password: 'password123',
      role: 'admin',
      phone: '+91 90000 00001',
      address: 'Hyderabad, Telangana'
    });

    const organizer = await User.create({
      name: 'Raghavendra Rao',
      email: 'organizer@darshanease.com',
      password: 'password123',
      role: 'organizer',
      phone: '+91 90000 00002',
      organizationName: 'Bharatiya Devasthanam Board',
      address: 'Tirupati, Andhra Pradesh'
    });

    const devotee = await User.create({
      name: 'Ananya Sharma',
      email: 'devotee@darshanease.com',
      password: 'password123',
      role: 'devotee',
      phone: '+91 98765 43210',
      address: 'Bengaluru, Karnataka'
    });

    const templeDefinitions = [
      {
        name: 'Sri Venkateswara Swamy Temple',
        deity: 'Lord Venkateswara',
        location: 'Tirumala Hills',
        city: 'Tirupati',
        state: 'Andhra Pradesh',
        description:
          'One of the most revered pilgrimage centers dedicated to Lord Venkateswara, offering organized Normal and VIP Darshan slots for devotees.',
        timings: '04:00 AM - 10:00 PM',
        contactPhone: '+91 877 2277777',
        contactEmail: 'helpdesk@tirumala-example.org',
        image: '/uploads/tirupati.svg',
        backdropFile: 'venkataeswara.jpeg',
        organizer: organizer._id
      },
      {
        name: 'Kashi Vishwanath Temple',
        deity: 'Lord Shiva (Vishwanath)',
        location: 'Lahori Tola, Dashashwamedh',
        city: 'Varanasi',
        state: 'Uttar Pradesh',
        description:
          'Sacred Jyotirlinga shrine situated on the western bank of the holy Ganga river, featuring Sugam Darshan and Rudrabhishekam services.',
        timings: '03:00 AM - 11:00 PM',
        contactPhone: '+91 542 2392629',
        contactEmail: 'support@kashi-example.org',
        image: '/uploads/kashi.svg',
        backdropFile: 'kashi.jpeg',
        organizer: organizer._id
      },
      {
        name: 'Meenakshi Amman Temple',
        deity: 'Goddess Meenakshi & Sundareswarar',
        location: 'Madurai Main, Vaigai River Bank',
        city: 'Madurai',
        state: 'Tamil Nadu',
        description:
          'Historic Dravidian architectural marvel celebrated for towering gopurams, peaceful sanctum darshan, and daily cultural rituals.',
        timings: '05:00 AM - 09:30 PM',
        contactPhone: '+91 452 2344360',
        contactEmail: 'info@meenakshi-example.org',
        image: '/uploads/meenakshi.svg',
        backdropFile: 'meenashi.jpeg',
        organizer: organizer._id
      },
      {
        name: 'Somnath Jyotirlinga Temple',
        deity: 'Lord Somnath (Shiva)',
        location: 'Prabhas Patan',
        city: 'Veraval',
        state: 'Gujarat',
        description:
          'The eternal first Jyotirlinga shrine overlooking the Arabian Sea, offering serene morning Normal Darshan, VIP Entry, and Aarti passes.',
        timings: '06:00 AM - 09:30 PM',
        contactPhone: '+91 2876 231212',
        contactEmail: 'desk@somnath-example.org',
        image: '/uploads/somnath.svg',
        backdropFile: 'Somnath Jyotirlinga Temple.jpeg',
        organizer: organizer._id
      }
    ];

    const temples = [];
    for (const def of templeDefinitions) {
      const { backdropFile, ...templeData } = def;
      const temple = new Temple(templeData);
      const backdrop = loadBackdropImage(backdropFile);
      if (backdrop) {
        temple.backdrop = backdrop;
        temple.image = `/api/temples/${temple._id}/backdrop`;
      }
      await temple.save();
      temples.push(temple);
    }

    const servicesPayload = [];
    temples.forEach((temple) => {
      servicesPayload.push(
        {
          temple: temple._id,
          category: 'Normal Darshan',
          title: 'Sarva / Normal Darshan',
          description: 'Standard queue darshan pass with scheduled time-slot entry.',
          price: 50,
          slotTiming: '06:00 AM - 09:00 AM',
          capacityPerDay: 500
        },
        {
          temple: temple._id,
          category: 'VIP Darshan',
          title: 'VIP Priority Darshan',
          description: 'Expedited priority sanctum entry with prasadam token.',
          price: 500,
          slotTiming: '09:30 AM - 11:30 AM',
          capacityPerDay: 120
        },
        {
          temple: temple._id,
          category: 'Special Pooja',
          title: 'Evening Aarti & Archana',
          description: 'Guided evening archana participation for families and pilgrims.',
          price: 300,
          slotTiming: '06:00 PM - 07:30 PM',
          capacityPerDay: 80
        }
      );
    });

    const services = await DarshanService.insertMany(servicesPayload);

    const tomorrow = new Date();
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
    tomorrow.setUTCHours(0, 0, 0, 0);

    const sampleService1 = services[1]; // Tirupati VIP
    const sampleService2 = services[3]; // Kashi Normal

    await Booking.create([
      {
        bookingCode: 'DE-TRPT1001',
        devotee: devotee._id,
        temple: temples[0]._id,
        darshanService: sampleService1._id,
        darshanCategory: sampleService1.category,
        darshanTitle: sampleService1.title,
        pricePerTicket: sampleService1.price,
        devoteeName: devotee.name,
        devoteePhone: devotee.phone,
        devoteeEmail: devotee.email,
        visitDate: tomorrow,
        slotTiming: sampleService1.slotTiming,
        ticketQuantity: 2,
        totalAmount: sampleService1.price * 2,
        status: 'Confirmed',
        qrData: JSON.stringify({
          bookingCode: 'DE-TRPT1001',
          temple: temples[0].name,
          category: sampleService1.category,
          devoteeName: devotee.name,
          visitDate: tomorrow.toISOString().split('T')[0],
          ticketQuantity: 2
        })
      },
      {
        bookingCode: 'DE-KASH1002',
        devotee: devotee._id,
        temple: temples[1]._id,
        darshanService: sampleService2._id,
        darshanCategory: sampleService2.category,
        darshanTitle: sampleService2.title,
        pricePerTicket: sampleService2.price,
        devoteeName: devotee.name,
        devoteePhone: devotee.phone,
        devoteeEmail: devotee.email,
        visitDate: tomorrow,
        slotTiming: sampleService2.slotTiming,
        ticketQuantity: 4,
        totalAmount: sampleService2.price * 4,
        status: 'Checked-In',
        qrData: JSON.stringify({
          bookingCode: 'DE-KASH1002',
          temple: temples[1].name,
          category: sampleService2.category,
          devoteeName: devotee.name,
          visitDate: tomorrow.toISOString().split('T')[0],
          ticketQuantity: 4
        })
      }
    ]);

    console.log('DarshanEase Seed Completed!');
    console.log('Demo Accounts:');
    console.log(`  Admin:     ${admin.email} / password123`);
    console.log(`  Organizer: ${organizer.email} / password123`);
    console.log(`  Devotee:   ${devotee.email} / password123`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedData();
