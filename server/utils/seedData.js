const bcrypt = require('bcryptjs');

function getInitialSeedData() {
  const adminHash = bcrypt.hashSync('admin123', 10);
  const customerHash = bcrypt.hashSync('customer123', 10);

  return {
    categories: [
      { id: 'cat-1', name: 'Developer Hardware', slug: 'hardware', description: 'Workstations, RISC-V boards & logic instruments' },
      { id: 'cat-2', name: 'Cybersecurity & Audit', slug: 'security', description: 'Hardware tokens, RF & penetration audit gear' },
      { id: 'cat-3', name: 'IoT & Smart Embedded', slug: 'iot', description: 'Edge AI sticks, LoRaWAN gateways & sensors' },
      { id: 'cat-4', name: 'Developer Accessories', slug: 'accessories', description: 'Custom mechanical keyboards & studio mounts' }
    ],
    users: [
      {
        id: 'user-admin-01',
        name: 'SHIVAM (Admin)',
        email: 'admin@techvault.io',
        passwordHash: adminHash,
        role: 'admin',
        createdAt: '2026-11-01T08:00:00.000Z',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        addresses: [
          {
            id: 'addr-admin-1',
            label: 'HQ Warehouse',
            fullName: 'SHIVAM Admin',
            phone: '+91 98765 00001',
            addressLine: 'SOET Innovation Lab, K.R. Mangalam University',
            city: 'Sohna, Gurugram',
            state: 'Haryana',
            postalCode: '122103'
          }
        ],
        wishlist: []
      },
      {
        id: 'user-cust-01',
        name: 'Shivam Student',
        email: 'shivam@techvault.io',
        passwordHash: customerHash,
        role: 'customer',
        createdAt: '2026-11-05T10:15:00.000Z',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
        addresses: [
          {
            id: 'addr-cust-1',
            label: 'University Campus',
            fullName: 'Shivam Student',
            phone: '+91 98765 43210',
            addressLine: 'Hostel Block C, Room 304, K.R. Mangalam University',
            city: 'Sohna, Gurugram',
            state: 'Haryana',
            postalCode: '122103'
          }
        ],
        wishlist: ['prod-02', 'prod-03']
      }
    ],
    products: [
      {
        id: 'prod-01',
        name: 'HyperDrive RISC-V DevStation Pro',
        category: 'Developer Hardware',
        categoryId: 'cat-1',
        price: 799,
        originalPrice: 899,
        stock: 14,
        rating: 4.9,
        reviewsCount: 38,
        featured: true,
        variants: ['32GB / 1TB NVMe', '64GB / 2TB NVMe'],
        image: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=600&q=80',
        description: 'Next-generation open architecture octacore RISC-V workstation equipped with 32GB LPDDR5 RAM and dual PCIe Gen4 slots for high-performance systems development.',
        reviews: [
          {
            id: 'rev-1',
            userId: 'user-cust-01',
            userName: 'Shivam Student',
            rating: 5,
            comment: 'Compiles Linux kernel builds super fast and runs whisper quiet.',
            createdAt: '2026-11-22T10:00:00.000Z'
          }
        ]
      },
      {
        id: 'prod-02',
        name: 'QuantumKey Hardware Security Token 5Ci',
        category: 'Cybersecurity & Audit',
        categoryId: 'cat-2',
        price: 85,
        originalPrice: 110,
        stock: 45,
        rating: 4.8,
        reviewsCount: 112,
        featured: true,
        variants: ['USB-C + NFC', 'USB-C + Lightning'],
        image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
        description: 'FIPS 140-2 Level 3 certified multi-protocol security key supporting FIDO2, WebAuthn, and PIV smart card authentication via dual USB-C and NFC.',
        reviews: []
      },
      {
        id: 'prod-03',
        name: 'ESP32-S3 Marauder RF Penetration Toolkit',
        category: 'Cybersecurity & Audit',
        categoryId: 'cat-2',
        price: 149,
        originalPrice: 180,
        stock: 8,
        rating: 5.0,
        reviewsCount: 64,
        featured: true,
        variants: ['Single-Band Kit', 'Dual-Band Lab Kit'],
        image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=600&q=80',
        description: 'Portable dual-band 2.4GHz/5GHz packet analysis, Bluetooth low-energy scanner, and wireless security audit platform with integrated IPS touchscreen.',
        reviews: []
      },
      {
        id: 'prod-04',
        name: 'TactileCode 75% Custom Mechanical Keyboard',
        category: 'Developer Accessories',
        categoryId: 'cat-4',
        price: 189,
        originalPrice: 220,
        stock: 22,
        rating: 4.7,
        reviewsCount: 95,
        featured: false,
        variants: ['Gateron Linear', 'Boba U4T Tactile'],
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
        description: 'Hot-swappable gasket-mounted mechanical keyboard featuring pre-lubed linear switches, PBT dye-sub keycaps, and customizable QMK/VIA firmware.',
        reviews: []
      },
      {
        id: 'prod-05',
        name: 'EdgeAI Neural Compute Stick (16 TOPS)',
        category: 'IoT & Smart Embedded',
        categoryId: 'cat-3',
        price: 129,
        originalPrice: 159,
        stock: 19,
        rating: 4.6,
        reviewsCount: 29,
        featured: false,
        variants: ['USB 3.2 Stick', 'M.2 M-Key Module'],
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
        description: 'Plug-and-play USB 3.2 edge inference accelerator delivering real-time deep learning computer vision and tensor operations at 3.5W power draw.',
        reviews: []
      },
      {
        id: 'prod-06',
        name: 'OLED Ambient Logic Analyzer (16 Channel)',
        category: 'Developer Hardware',
        categoryId: 'cat-1',
        price: 249,
        originalPrice: 289,
        stock: 11,
        rating: 4.9,
        reviewsCount: 42,
        featured: false,
        variants: ['8-Channel', '16-Channel Pro'],
        image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80',
        description: 'High-speed 500MHz digital logic analyzer with protocol decoders for I2C, SPI, UART, CAN, and USB 2.0 in an aluminum CNC enclosure.',
        reviews: []
      },
      {
        id: 'prod-07',
        name: 'UltraWide Ergonomic Monitor Arm Single-Pole',
        category: 'Developer Accessories',
        categoryId: 'cat-4',
        price: 99,
        originalPrice: 129,
        stock: 30,
        rating: 4.8,
        reviewsCount: 88,
        featured: false,
        variants: ['Matte Black', 'Space Grey'],
        image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80',
        description: 'Heavy-duty gas-spring desk mount supporting curved monitors up to 49 inches and 20kg with integrated cable management.',
        reviews: []
      },
      {
        id: 'prod-08',
        name: 'LoRaWAN Long-Range Gateway Hub v2',
        category: 'IoT & Smart Embedded',
        categoryId: 'cat-3',
        price: 219,
        originalPrice: 260,
        stock: 15,
        rating: 4.7,
        reviewsCount: 24,
        featured: false,
        variants: ['868MHz EU/IN', '915MHz US'],
        image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80',
        description: 'Outdoor IP67 weatherproof multi-channel LoRaWAN receiver supporting 15km line-of-sight wireless telemetry with PoE gigabit backhaul.',
        reviews: []
      }
    ],
    carts: {
      'user-cust-01': [
        { productId: 'prod-02', variant: 'USB-C + NFC', quantity: 1, addedAt: '2026-11-28T14:30:00.000Z' }
      ]
    },
    orders: [
      {
        id: 'ORD-88201',
        userId: 'user-cust-01',
        userName: 'Shivam Student',
        userEmail: 'shivam@techvault.io',
        items: [
          {
            productId: 'prod-03',
            name: 'ESP32-S3 Marauder RF Penetration Toolkit',
            variant: 'Dual-Band Lab Kit',
            price: 149,
            quantity: 1,
            image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=600&q=80'
          }
        ],
        subtotal: 149,
        shipping: 0,
        tax: 18,
        total: 167,
        shippingAddress: {
          fullName: 'Shivam Student',
          phone: '+91 98765 43210',
          addressLine: 'Hostel Block C, Room 304, K.R. Mangalam University',
          city: 'Sohna, Gurugram',
          state: 'Haryana',
          postalCode: '122103'
        },
        paymentMethod: 'Mock Sandbox Card (Approved)',
        paymentStatus: 'Paid',
        orderStatus: 'Shipped',
        trackingNumber: 'TRK-98421042-IN',
        createdAt: '2026-11-26T12:00:00.000Z',
        updatedAt: '2026-11-28T09:30:00.000Z'
      }
    ]
  };
}

module.exports = { getInitialSeedData };
