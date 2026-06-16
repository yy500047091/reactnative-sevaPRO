import { Server as SocketServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { createClient } from 'redis';
import { Booking } from '../models/Booking';
import { Worker } from '../models/Worker';

let io: SocketServer | null = null;
let redisClient: any = null;
const memoryLocationCache = new Map<string, { lat: number; lng: number; heading?: number; timestamp: number }>();

const SIMULATION_MODE = process.env.SIMULATION_MODE === 'true';

export const initSocket = async (server: HTTPServer) => {
  io = new SocketServer(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  // Setup Redis Client
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  try {
    redisClient = createClient({ url: redisUrl });
    redisClient.on('error', (err: any) => console.log('Redis Client Error', err));
    await redisClient.connect();
    console.log('Connected to Redis for live location cache.');
  } catch (err) {
    console.log('Redis not running or failed to connect. Using in-memory fallback for GPS storage.');
    redisClient = null;
  }

  io.on('connection', (socket: Socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Join Rooms (Booking channels or Customer channels or support tickets)
    socket.on('joinRoom', (roomName: string) => {
      socket.join(roomName);
      console.log(`Socket ${socket.id} joined room: ${roomName}`);
    });

    // Leave Rooms
    socket.on('leaveRoom', (roomName: string) => {
      socket.leave(roomName);
      console.log(`Socket ${socket.id} left room: ${roomName}`);
    });

    // Real-Time GPS Tracking updates from Worker App
    socket.on('workerLocation', async (data: {
      bookingId: string;
      workerId: string;
      lat: number;
      lng: number;
      heading?: number;
      speed?: number;
      timestamp: number;
    }) => {
      const { bookingId, workerId, lat, lng, heading, timestamp } = data;
      console.log(`Location update from worker ${workerId}: [${lat}, ${lng}] for Booking ${bookingId}`);

      const locationData = { lat, lng, heading, timestamp };

      // 1. Cache location in Redis (or fall back to in-memory Cache)
      const cacheKey = `worker:${workerId}:location`;
      if (redisClient) {
        await redisClient.set(cacheKey, JSON.stringify(locationData));
      } else {
        memoryLocationCache.set(cacheKey, locationData);
      }

      // 2. Broadcast to customer room (booking:{bookingId})
      socket.to(`booking:${bookingId}`).emit('locationUpdate', { lat, lng, heading });

      // 3. Broadcast to all active admins
      io?.to('admin_live_tracking').emit('adminWorkerLocationUpdate', {
        workerId,
        bookingId,
        lat,
        lng,
        heading,
      });

      // 4. Batch location history write in MongoDB (e.g. every 30 seconds for audit log)
      // For simplicity, write directly or throttle in production. We append to booking log here.
      try {
        await Booking.updateOne(
          { bookingId },
          {
            $push: {
              workerLocationHistory: { lat, lng, timestamp: new Date(timestamp) },
            },
          }
        );
      } catch (err) {
        console.error('Error saving location history to MongoDB:', err);
      }

      // 5. Update worker's live database coordinates for matching queries
      try {
        await Worker.updateOne(
          { _id: workerId },
          {
            $set: {
              location: { type: 'Point', coordinates: [lng, lat] },
            },
          }
        );
      } catch (err) {
        console.error('Error updating worker live coordinates in DB:', err);
      }
    });

    // Real-time Chat message sender
    socket.on('sendMessage', async (data: {
      roomId: string; // e.g. booking:chat:123 or support:ticket:123
      senderId: string;
      senderRole: 'customer' | 'worker' | 'agent' | 'bot';
      senderName: string;
      message: string;
      type: 'text' | 'image' | 'file';
      attachmentUrl?: string;
    }) => {
      const { roomId, senderId, senderRole, senderName, message, type, attachmentUrl } = data;
      console.log(`Chat Message in ${roomId} from ${senderName}: ${message}`);

      const chatMessage = {
        sender: { id: senderId, role: senderRole, name: senderName },
        message,
        type,
        attachmentUrl,
        createdAt: new Date(),
      };

      // Broadcast to users in the same room
      socket.to(roomId).emit('newMessage', chatMessage);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getLiveWorkerLocation = async (workerId: string) => {
  const cacheKey = `worker:${workerId}:location`;
  if (redisClient) {
    const cached = await redisClient.get(cacheKey);
    if (cached) return JSON.parse(cached);
  }
  return memoryLocationCache.get(cacheKey) || null;
};

export const emitToRoom = (roomName: string, eventName: string, data: any) => {
  if (io) {
    io.to(roomName).emit(eventName, data);
  }
};
