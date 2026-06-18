'use client';

const GATEWAY_URL = process.env.NEXT_PUBLIC_GATEWAY_URL || 'http://localhost:8080';

// ==========================================
// MOCK DATABASE INITIALIZER
// ==========================================
interface MockDB {
  wallet: {
    balance: number;
    history: Array<{ id: string; amount: number; type: 'credit' | 'debit'; description: string; date: string }>;
  };
  rides: Array<{
    id: string;
    pickup: string;
    dropoff: string;
    price: number;
    paymentMethod: string;
    status: 'PENDING' | 'ASSIGNED' | 'PICKING_UP' | 'ON_THE_WAY' | 'ARRIVED' | 'COMPLETED' | 'CANCELLED';
    driverName?: string;
    driverVehicle?: string;
    driverRating?: number;
    driverReview?: string;
    createdAt: string;
  }>;
  foodorders: Array<{
    id: string;
    merchantId: string;
    merchantName: string;
    items: Array<{ name: string; price: number; quantity: number }>;
    subtotal: number;
    deliveryFee: number;
    total: number;
    status: 'CONFIRMED' | 'PREPARING' | 'ON_DELIVERY' | 'ARRIVED' | 'COMPLETED' | 'CANCELLED';
    paymentMethod: string;
    driverName?: string;
    driverRating?: number;
    merchantRating?: number;
    createdAt: string;
  }>;
  merchants: Array<{
    id: string;
    name: string;
    rating: number;
    address: string;
    image: string;
    category: string;
    menu: Array<{ id: string; name: string; price: number; description: string }>;
  }>;
  promos: Array<{
    id: string;
    title: string;
    code: string;
    discount: string;
    description: string;
    expiry: string;
  }>;
  chats: Array<{
    roomId: string;
    participantName: string;
    messages: Array<{ sender: 'user' | 'driver' | 'merchant'; text: string; timestamp: string }>;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    body: string;
    time: string;
    type: 'ride' | 'food' | 'wallet' | 'promo' | 'general';
  }>;
  driverState: {
    isOnline: boolean;
    location: string;
    earnings: number;
    assignedRideId: string | null;
  };
}

const DEFAULT_MERCHANTS = [
  {
    id: 'm1',
    name: 'Nasi Goreng Brutal',
    rating: 4.8,
    address: 'Jl. Sudirman No. 12',
    image: '🍳',
    category: 'Local Food',
    menu: [
      { id: 'menu_m1_1', name: 'Nasi Goreng Spesial', price: 25000, description: 'Nasi goreng dengan telur mata sapi, ayam, dan sosis.' },
      { id: 'menu_m1_2', name: 'Nasi Goreng Keju', price: 28000, description: 'Nasi goreng bertabur keju melimpah.' },
      { id: 'menu_m1_3', name: 'Es Teh Manis', price: 5000, description: 'Es teh manis segar.' },
    ],
  },
  {
    id: 'm2',
    name: 'Kopi Anak Baik',
    rating: 4.9,
    address: 'Sudirman Central Business District',
    image: '☕',
    category: 'Beverage',
    menu: [
      { id: 'menu_m2_1', name: 'Es Kopi Susu Aren', price: 18000, description: 'Kopi susu dengan gula aren pilihan.' },
      { id: 'menu_m2_2', name: 'Croissant Butter', price: 22000, description: 'Roti croissant renyah rasa mentega.' },
      { id: 'menu_m2_3', name: 'Americano Ice', price: 15000, description: 'Double shot espresso dingin.' },
    ],
  },
  {
    id: 'm3',
    name: 'Burger Neo-Brutalist',
    rating: 4.7,
    address: 'Blok M Square',
    image: '🍔',
    category: 'Fast Food',
    menu: [
      { id: 'menu_m3_1', name: 'Double Cheese Smash Burger', price: 45000, description: 'Dua tumpuk daging sapi panggang dengan keju cheddar cair.' },
      { id: 'menu_m3_2', name: 'Truffle Fries', price: 20000, description: 'Kentang goreng dengan minyak truffle premium.' },
    ],
  },
];

const DEFAULT_PROMOS = [
  { id: 'p1', title: 'HEMAT GORIDE', code: 'GORIDENEO', discount: 'Diskon 50%', description: 'Potongan hingga Rp 10.000 untuk perjalanan pertamamu.', expiry: '30 Juni 2026' },
  { id: 'p2', title: 'KENYANG MAKAN', code: 'FOODLOVE', discount: 'Diskon 30%', description: 'Diskon makanan di merchant bertanda khusus.', expiry: '25 Juni 2026' },
  { id: 'p3', title: 'GOPAY BACK', code: 'PAYBACK', discount: 'Cashback 10%', description: 'Maksimal cashback Rp 15.000 menggunakan saldo GoPay.', expiry: '15 Juli 2026' },
];

const DEFAULT_NOTIFICATIONS = [
  { id: 'n1', title: 'Selamat Datang!', body: 'Terima kasih telah bergabung dengan Furab Super-App.', time: 'Baru saja', type: 'general' as const },
  { id: 'n2', title: 'Cashback Menantimu!', body: 'Lakukan transaksi pertama menggunakan GoPay dan dapatkan cashback.', time: '1 jam yang lalu', type: 'wallet' as const },
];

export const getMockDB = (): MockDB => {
  if (typeof window === 'undefined') {
    return {
      wallet: { balance: 250000, history: [] },
      rides: [],
      foodorders: [],
      merchants: DEFAULT_MERCHANTS,
      promos: DEFAULT_PROMOS,
      chats: [],
      notifications: DEFAULT_NOTIFICATIONS,
      driverState: { isOnline: false, location: 'Sudirman', earnings: 0, assignedRideId: null },
    };
  }

  const stored = localStorage.getItem('furab_mock_db');
  if (stored) {
    return JSON.parse(stored);
  }

  const newDb: MockDB = {
    wallet: {
      balance: 250000,
      history: [
        { id: 'tx_init', amount: 250000, type: 'credit', description: 'Welcome Balance', date: new Date().toLocaleDateString('id-ID') }
      ],
    },
    rides: [],
    foodorders: [],
    merchants: DEFAULT_MERCHANTS,
    promos: DEFAULT_PROMOS,
    chats: [],
    notifications: DEFAULT_NOTIFICATIONS,
    driverState: { isOnline: false, location: 'Sudirman', earnings: 0, assignedRideId: null },
  };

  localStorage.setItem('furab_mock_db', JSON.stringify(newDb));
  return newDb;
};

export const saveMockDB = (db: MockDB) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('furab_mock_db', JSON.stringify(db));
    // Trigger storage event so other tabs/hooks update
    window.dispatchEvent(new Event('storage'));
  }
};

// ==========================================
// CORE API FETCH & FALLBACK ROUTING
// ==========================================

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('furab_token') : null;
  const isMock = typeof window !== 'undefined' ? localStorage.getItem('furab_mock_mode') === 'true' : false;

  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  headers.set('Content-Type', 'application/json');

  const fullUrl = `${GATEWAY_URL}${path}`;

  // If mock mode is forced, run mock directly
  if (isMock) {
    return handleMockRequest<T>(path, options);
  }

  try {
    const res = await fetch(fullUrl, { ...options, headers });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.error || `HTTP error ${res.status}`);
    }
    const body = await res.json();
    // Wrap to support the standard API Gateway envelope: { success: true, data: T }
    return body.data !== undefined ? body.data : body;
  } catch (err) {
    console.warn(`Fetch to ${fullUrl} failed. Falling back to Mock DB:`, err);
    // Enable mock mode globally
    if (typeof window !== 'undefined') {
      localStorage.setItem('furab_mock_mode', 'true');
    }
    return handleMockRequest<T>(path, options);
  }
}

// ==========================================
// MOCK CONTROLLER
// ==========================================

function handleMockRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const db = getMockDB();
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body as string) : {};

  // Log matching route
  console.log(`[MOCK DB] ${method} ${path}`, body);

  return new Promise((resolve, reject) => {
    // Timeout to simulate realistic network delay
    setTimeout(() => {
      // WALLET SERVICE
      if (path.startsWith('/api/v1/wallets/')) {
        const parts = path.split('/');
        const userId = parts[parts.length - 1];
        
        if (method === 'GET') {
          return resolve({
            balance: db.wallet.balance,
            user_id: userId,
            history: db.wallet.history,
          } as T);
        }
        
        if (method === 'POST' && path.endsWith('/credit')) {
          const amount = Number(body.amount) || 0;
          db.wallet.balance += amount;
          db.wallet.history.unshift({
            id: `tx_${Math.random().toString(36).substr(2, 9)}`,
            amount,
            type: 'credit',
            description: body.description || 'Top Up GoPay',
            date: new Date().toLocaleDateString('id-ID'),
          });
          saveMockDB(db);
          return resolve({ success: true, balance: db.wallet.balance } as T);
        }

        if (method === 'POST' && path.endsWith('/debit')) {
          const amount = Number(body.amount) || 0;
          if (db.wallet.balance < amount) {
            return reject(new Error('Saldo GoPay tidak mencukupi'));
          }
          db.wallet.balance -= amount;
          db.wallet.history.unshift({
            id: `tx_${Math.random().toString(36).substr(2, 9)}`,
            amount,
            type: 'debit',
            description: body.description || 'Transfer GoPay',
            date: new Date().toLocaleDateString('id-ID'),
          });
          saveMockDB(db);
          return resolve({ success: true, balance: db.wallet.balance } as T);
        }
      }

      // RIDE ORDER SERVICE
      if (path === '/api/v1/rides' && method === 'POST') {
        const newRide = {
          id: `ride_${Math.random().toString(36).substr(2, 9)}`,
          pickup: body.pickup,
          dropoff: body.dropoff,
          price: body.price || 15000,
          paymentMethod: body.payment_method || 'GoPay',
          status: 'PENDING' as const,
          createdAt: new Date().toLocaleTimeString('id-ID'),
        };
        db.rides.unshift(newRide);
        saveMockDB(db);
        return resolve(newRide as T);
      }

      if (path.startsWith('/api/v1/rides/')) {
        const parts = path.split('/');
        const rideId = parts[parts.length - 1];
        const rideIdx = db.rides.findIndex(r => r.id === rideId);
        
        if (rideIdx === -1) {
          return reject(new Error('Ride order not found'));
        }

        const ride = db.rides[rideIdx];

        if (method === 'GET') {
          // Progress simulation for match matching
          if (ride.status === 'PENDING') {
            // Auto match driver after a few seconds of polling
            ride.status = 'ASSIGNED';
            ride.driverName = 'Budi Santoso';
            ride.driverVehicle = 'Honda Vario - B 1234 ABC';
            db.driverState.assignedRideId = rideId;
            saveMockDB(db);

            // Add notification
            db.notifications.unshift({
              id: `notif_${Math.random().toString(36).substr(2, 9)}`,
              title: 'Driver Ditemukan!',
              body: `Budi Santoso sedang menjemputmu.`,
              time: 'Baru saja',
              type: 'ride',
            });
            saveMockDB(db);
          }
          return resolve(ride as T);
        }

        if (method === 'POST' && path.endsWith('/ratings')) {
          ride.status = 'COMPLETED';
          ride.driverRating = body.rating;
          ride.driverReview = body.review;
          
          // Deduct from wallet if using GoPay
          if (ride.paymentMethod === 'GoPay') {
            db.wallet.balance -= ride.price;
            db.wallet.history.unshift({
              id: `tx_${Math.random().toString(36).substr(2, 9)}`,
              amount: ride.price,
              type: 'debit',
              description: `GoRide ke ${ride.dropoff}`,
              date: new Date().toLocaleDateString('id-ID'),
            });
          }

          saveMockDB(db);
          return resolve({ success: true } as T);
        }

        // Status update requests from Driver Mode
        if (method === 'PUT') {
          if (path.endsWith('/assign')) {
            ride.status = 'ASSIGNED';
            ride.driverName = 'Pak Driver';
            ride.driverVehicle = 'Beat B 9999 XYZ';
            db.driverState.assignedRideId = ride.id;
          } else if (path.endsWith('/picking-up')) {
            ride.status = 'PICKING_UP';
          } else if (path.endsWith('/on-the-way')) {
            ride.status = 'ON_THE_WAY';
          } else if (path.endsWith('/complete')) {
            ride.status = 'COMPLETED';
            db.driverState.earnings += ride.price;
            db.driverState.assignedRideId = null;
          }
          saveMockDB(db);
          return resolve(ride as T);
        }
      }

      if (path === '/api/v1/rides' && method === 'GET') {
        return resolve(db.rides as T);
      }

      // MATCHING SERVICE
      if (path === '/api/v1/matchs' && method === 'POST') {
        // Return a mock matching acknowledgment
        return resolve({ success: true, message: 'Matching process initiated' } as T);
      }

      // PRICING SERVICE
      if (path === '/api/v1/prices/estimate' && method === 'POST') {
        // Simple mock price calculator
        const baseRate = 10000;
        const multiplier = body.pickup === 'Monas' || body.dropoff === 'Sudirman' ? 1.5 : 1.0;
        return resolve({
          pickup: body.pickup,
          dropoff: body.dropoff,
          estimate_price: baseRate * multiplier,
          distance_km: 4.5 * multiplier,
        } as T);
      }

      // FOOD ORDER SERVICE
      if (path === '/api/v1/foodorders' && method === 'POST') {
        const orderId = `food_${Math.random().toString(36).substr(2, 9)}`;
        const newOrder = {
          id: orderId,
          merchantId: body.merchant_id || 'm1',
          merchantName: body.merchant_name || 'Resto Partner',
          items: body.items || [],
          subtotal: body.subtotal || 0,
          deliveryFee: body.delivery_fee || 10000,
          total: body.total || 0,
          status: 'CONFIRMED' as const,
          paymentMethod: body.payment_method || 'GoPay',
          driverName: 'Rian Wijaya',
          createdAt: new Date().toLocaleTimeString('id-ID'),
        };

        db.foodorders.unshift(newOrder);
        
        // Deduct wallet balance
        if (newOrder.paymentMethod === 'GoPay') {
          db.wallet.balance -= newOrder.total;
          db.wallet.history.unshift({
            id: `tx_${Math.random().toString(36).substr(2, 9)}`,
            amount: newOrder.total,
            type: 'debit',
            description: `GoFood: ${newOrder.merchantName}`,
            date: new Date().toLocaleDateString('id-ID'),
          });
        }

        saveMockDB(db);
        return resolve(newOrder as T);
      }

      if (path.startsWith('/api/v1/foodorders/')) {
        const parts = path.split('/');
        const orderId = parts[parts.length - 1];
        const orderIdx = db.foodorders.findIndex(f => f.id === orderId);

        if (orderIdx === -1) {
          return reject(new Error('Food order not found'));
        }

        const order = db.foodorders[orderIdx];

        if (method === 'GET') {
          // Simulate simple flow prep -> delivery -> arrived
          if (order.status === 'CONFIRMED') {
            order.status = 'PREPARING';
            saveMockDB(db);
          } else if (order.status === 'PREPARING') {
            order.status = 'ON_DELIVERY';
            saveMockDB(db);
          }
          return resolve(order as T);
        }
      }

      if (path === '/api/v1/foodorders' && method === 'GET') {
        return resolve(db.foodorders as T);
      }

      // MERCHANT & MENU SERVICES
      if (path === '/api/v1/merchants' && method === 'GET') {
        return resolve(db.merchants as T);
      }

      if (path.startsWith('/api/v1/menus')) {
        const urlParams = new URLSearchParams(path.split('?')[1] || '');
        const merchantId = urlParams.get('merchant_id') || 'm1';
        const merchant = db.merchants.find(m => m.id === merchantId);
        return resolve((merchant ? merchant.menu : []) as T);
      }

      // PROMO SERVICE
      if (path === '/api/v1/promos' && method === 'GET') {
        return resolve(db.promos as T);
      }

      // NOTIFICATION SERVICE
      if (path === '/api/v1/notifications' && method === 'GET') {
        return resolve(db.notifications as T);
      }

      // CHAT SERVICE
      if (path === '/api/v1/chats' && method === 'GET') {
        return resolve(db.chats as T);
      }

      if (path.startsWith('/api/v1/chats/send') && method === 'POST') {
        const roomId = body.room_id || 'room_1';
        let room = db.chats.find(c => c.roomId === roomId);
        if (!room) {
          room = { roomId, participantName: 'Driver Budi', messages: [] };
          db.chats.push(room);
        }
        room.messages.push({
          sender: 'user',
          text: body.text,
          timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        });

        // Trigger auto reply after 2 seconds
        setTimeout(() => {
          const freshDb = getMockDB();
          const r = freshDb.chats.find(c => c.roomId === roomId);
          if (r) {
            r.messages.push({
              sender: 'driver',
              text: 'Siap kak, segera meluncur sesuai rute ya!',
              timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
            });
            saveMockDB(freshDb);
          }
        }, 2000);

        saveMockDB(db);
        return resolve({ success: true } as T);
      }

      // EMERGENCY SERVICE
      if (path === '/api/v1/emergencys' && method === 'POST') {
        const newSos = {
          id: `sos_${Date.now()}`,
          userId: body.user_id || 'usr_123',
          latitude: body.latitude || -6.2088,
          longitude: body.longitude || 106.8456,
          status: 'ALERTED',
          createdAt: new Date().toISOString(),
        };
        db.notifications.unshift({
          id: `notif_sos_${Date.now()}`,
          title: '🚨 DARURAT TERKIRIM',
          body: 'Sinyal SOS terkirim. Petugas medis/keamanan terdekat sedang dikerahkan.',
          time: 'Baru saja',
          type: 'general',
        });
        saveMockDB(db);
        return resolve(newSos as T);
      }

      // LOCATION SERVICE
      if (path === '/api/v1/locations' && method === 'POST') {
        return resolve({ success: true, message: 'Location recorded successfully' } as T);
      }

      // DRIVER HOME & UPDATE LOCATION
      if (path === '/api/v1/drivers' && method === 'POST') {
        db.driverState.isOnline = body.online ?? true;
        saveMockDB(db);
        return resolve(db.driverState as T);
      }

      if (path.startsWith('/api/v1/drivers/') && path.endsWith('/location') && method === 'PUT') {
        db.driverState.location = body.location || 'Sudirman';
        saveMockDB(db);
        return resolve({ success: true } as T);
      }

      // RATING SERVICE
      if (path === '/api/v1/ratings' && method === 'POST') {
        return resolve({ success: true, message: 'Rating submitted' } as T);
      }

      // Default fallback
      return resolve({ success: true } as unknown as T);
    }, 400);
  });
}
