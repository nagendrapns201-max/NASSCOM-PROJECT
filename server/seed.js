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

const loadBackdropImage = (filename) => {
  const candidates = [
    path.join('S:\\pic', filename),
    path.join(__dirname, 'uploads', filename)
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath).toLowerCase();
      const contentType =
        ext === '.svg'
          ? 'image/svg+xml'
          : ext === '.webp'
          ? 'image/webp'
          : 'image/jpeg';
      return {
        data: fs.readFileSync(filePath),
        contentType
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
        description: 'A sacred pilgrimage center dedicated to Lord Venkateswara.',
        timings: '04:00 AM - 10:00 PM',
        contactPhone: '+91 877 2277777',
        contactEmail: 'helpdesk@tirumala-example.org',
        image: '/uploads/tirupati.svg',
        backdropFile: 'venkataeswara.jpeg',
        organizer: organizer._id
      },
      {
        name: 'Sri Lakshmi Venkateswara Swamy Devasthanam',
        deity: 'Lord Venkateswara',
        location: 'Devuni Kadapa',
        city: 'Kadapa',
        state: 'Andhra Pradesh',
        description: 'A sacred temple dedicated to Lord Venkateswara.',
        timings: '05:00 AM - 09:00 PM',
        image: '/uploads/default-temple.svg',
        backdropFile: 'lakshmi-venkateswara.jpeg',
        organizer: organizer._id
      },
      {
        name: 'Sri Govindaraja Swamy Temple',
        deity: 'Lord Govindaraja Swamy',
        location: 'Tirupati',
        city: 'Tirupati',
        state: 'Andhra Pradesh',
        description: 'A historic Vaishnavite temple dedicated to Lord Govindaraja Swamy.',
        timings: '05:00 AM - 09:00 PM',
        image: '/uploads/default-temple.svg',
        backdropFile: 'govindaraja.jpeg',
        organizer: organizer._id
      },
      {
        name: 'Sri Kapileswara Swamy Temple',
        deity: 'Lord Shiva',
        location: 'Kapila Theertham',
        city: 'Tirupati',
        state: 'Andhra Pradesh',
        description: 'A sacred Shiva temple located near the foothills of Tirumala.',
        timings: '05:00 AM - 09:00 PM',
        image: '/uploads/default-temple.svg',
        backdropFile: 'kapileswara.jpeg',
        organizer: organizer._id
      },
      {
        name: 'Sri Prasanna Venkateswara Swamy Temple',
        deity: 'Lord Venkateswara',
        location: 'Appalayagunta',
        city: 'Appalayagunta',
        state: 'Andhra Pradesh',
        description: 'A famous temple dedicated to Lord Venkateswara in his blessing posture.',
        timings: '05:30 AM - 08:30 PM',
        image: '/uploads/default-temple.svg',
        backdropFile: 'prasanna-venkateswara.jpeg',
        organizer: organizer._id
      },
      {
        name: 'Srikalahasti Temple',
        deity: 'Lord Shiva',
        location: 'Srikalahasti',
        city: 'Srikalahasti',
        state: 'Andhra Pradesh',
        description: 'A famous Shiva temple representing the element of air.',
        timings: '05:00 AM - 09:00 PM',
        image: '/uploads/default-temple.svg',
        backdropFile: 'default-temple.svg',
        organizer: organizer._id
      },
      {
        name: 'Kashi Vishwanath Temple',
        deity: 'Lord Shiva',
        location: 'Vishwanath Gali',
        city: 'Varanasi',
        state: 'Uttar Pradesh',
        description: 'One of the twelve sacred Jyotirlinga temples dedicated to Lord Shiva.',
        timings: '03:00 AM - 11:00 PM',
        contactPhone: '+91 542 2392629',
        contactEmail: 'support@kashi-example.org',
        image: '/uploads/kashi.svg',
        backdropFile: 'kashi.jpeg',
        organizer: organizer._id
      },
      {
        name: 'Meenakshi Amman Temple',
        deity: 'Goddess Meenakshi and Lord Sundareswarar',
        location: 'Madurai',
        city: 'Madurai',
        state: 'Tamil Nadu',
        description: 'A historic temple famous for its magnificent Dravidian architecture.',
        timings: '05:00 AM - 09:30 PM',
        contactPhone: '+91 452 2344360',
        contactEmail: 'info@meenakshi-example.org',
        image: '/uploads/meenakshi.svg',
        backdropFile: 'meenashi.jpeg',
        organizer: organizer._id
      },
      {
        name: 'Somnath Jyotirlinga Temple',
        deity: 'Lord Shiva',
        location: 'Prabhas Patan',
        city: 'Veraval',
        state: 'Gujarat',
        description: 'A sacred Jyotirlinga temple located on the coast of the Arabian Sea.',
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

    const sampleService1 = services[1];
    const sampleService2 = services[19];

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
        temple: temples[6]._id,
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
          temple: temples[6].name,
          category: sampleService2.category,
          devoteeName: devotee.name,
          visitDate: tomorrow.toISOString().split('T')[0],
          ticketQuantity: 4
        })
      }
    ]);

    console.log('DarshanEase Seed Completed! (9 temples)');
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
