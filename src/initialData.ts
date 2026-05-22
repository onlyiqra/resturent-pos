import { MenuItem, Table, User, Ingredient, Customer, Order, RestaurantConfig } from './types';

export const INITIAL_CONFIG: RestaurantConfig = {
  name: "Royal Spice Restaurant",
  logo: "👑",
  address: "Plot 42, Sector F-11, Islamabad, Pakistan",
  phone: "+92 51 111-789-111",
  currency: "PKR",
  taxRate: 16,
  receiptHeader: "Welcome to Royal Spice\nWhere Taste Meets Royalty",
  receiptFooter: "Thank you for dining with us!\nDeveloped with Excellence."
};

export const INITIAL_STAFF: User[] = [
  { id: "staff-1", username: "admin", name: "Administrator", role: "admin", salesPerformance: 45000, ordersHandled: 12, shiftStart: "09:00", shiftEnd: "17:00" },
  { id: "staff-2", username: "manager", name: "Sarah Khan", role: "manager", salesPerformance: 32000, ordersHandled: 8, shiftStart: "12:00", shiftEnd: "20:00" },
  { id: "staff-3", username: "cashier", name: "Amir Shah", role: "cashier", salesPerformance: 28000, ordersHandled: 14, shiftStart: "09:00", shiftEnd: "18:00" },
  { id: "staff-4", username: "waiter", name: "Zain Ali", role: "waiter", salesPerformance: 12500, ordersHandled: 6, shiftStart: "16:00", shiftEnd: "23:00" }
];

export const INITIAL_INGREDIENTS: Ingredient[] = [
  { id: "ing-1", name: "Basmati Rice", stock: 120, unit: "kg", minLimit: 20 },
  { id: "ing-2", name: "Chicken Boneless", stock: 45, unit: "kg", minLimit: 15 },
  { id: "ing-3", name: "Cooking Oil", stock: 8, unit: "liters", minLimit: 10 }, // Low Stock! (8 < 10)
  { id: "ing-4", name: "Mutton Shoulder", stock: 25, unit: "kg", minLimit: 10 },
  { id: "ing-5", name: "Fresh Cream", stock: 15, unit: "packs", minLimit: 5 },
  { id: "ing-6", name: "Green Chilies", stock: 5, unit: "kg", minLimit: 2 },
  { id: "ing-7", name: "Mozzarella Cheese", stock: 3, unit: "kg", minLimit: 5 }, // Low Stock! (3 < 5)
  { id: "ing-8", name: "Coca Cola Cans", stock: 150, unit: "pcs", minLimit: 30 }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  { phone: "03001234567", name: "Kamran Akmal", loyaltyPoints: 240, isVip: true, birthday: "1994-05-22", visitCount: 15, totalSpent: 42000 },
  { phone: "03217654321", name: "Ayesha Malik", loyaltyPoints: 120, isVip: false, birthday: "1997-08-14", visitCount: 6, totalSpent: 18500 },
  { phone: "03339998887", name: "Bilal Lodhi", loyaltyPoints: 800, isVip: true, birthday: "1989-11-03", visitCount: 32, totalSpent: 124000 }
];

// 6 Categories with 5 items each = 30 items
export const INITIAL_MENU: MenuItem[] = [
  // 1. Starters
  {
    id: "item-1",
    name: "Chicken Seekh Kabab",
    price: 950,
    category: "Starters",
    description: "Minced chicken seasoned with royal spices, grilled on skewers.",
    available: true,
    isChefSpecial: true,
    isBestSeller: false,
    variants: [{ name: "Standard", price: 950 }, { name: "Double Platter", price: 1800 }],
    image: "🍢",
    ingredients: [{ ingredientId: "ing-2", amount: 0.3 }]
  },
  {
    id: "item-2",
    name: "Crispy Finger Fish",
    price: 1100,
    category: "Starters",
    description: "Deep-fried battered fish strips served with tartar sauce.",
    available: true,
    isChefSpecial: false,
    isBestSeller: true,
    image: "🐟",
    ingredients: []
  },
  {
    id: "item-3",
    name: "Spiced Potato Samosas",
    price: 350,
    category: "Starters",
    description: "Triangular pastries filled with spicy potato and green peas.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    image: "🥟",
    ingredients: []
  },
  {
    id: "item-4",
    name: "Stuffed Cheese Mushrooms",
    price: 850,
    category: "Starters",
    description: "Batter-fried mushrooms loaded with melted cheddar and mozzarella.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    image: "🍄",
    ingredients: [{ ingredientId: "ing-7", amount: 0.1 }]
  },
  {
    id: "item-5",
    name: "Royal Soup (Hot & Sour)",
    price: 490,
    category: "Starters",
    description: "Classic fiery thick soup with chicken shredding and bamboo shoots.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    variants: [{ name: "CUP", price: 490 }, { name: "BOWL", price: 950 }],
    image: "🥣",
    ingredients: [{ ingredientId: "ing-2", amount: 0.05 }]
  },

  // 2. Main Course
  {
    id: "item-6",
    name: "Chicken Karahi (Royal)",
    price: 1450,
    category: "Main Course",
    description: "Wok-cooked chicken with fresh ginger, garlic, tomatoes and hand-ground spices.",
    available: true,
    isChefSpecial: true,
    isBestSeller: true,
    variants: [{ name: "Half KG", price: 1450 }, { name: "Full KG", price: 2700 }],
    image: "🥘",
    ingredients: [{ ingredientId: "ing-2", amount: 0.5 }, { ingredientId: "ing-3", amount: 0.1 }]
  },
  {
    id: "item-7",
    name: "Mutton Handi (Clay Pot)",
    price: 1950,
    category: "Main Course",
    description: "Boneless mutton cooked slowly in an authentic clay pot with cream gravy.",
    available: true,
    isChefSpecial: false,
    isBestSeller: true,
    variants: [{ name: "Half KG", price: 1950 }, { name: "Full KG", price: 3700 }],
    image: "🏺",
    ingredients: [{ ingredientId: "ing-4", amount: 0.5 }, { ingredientId: "ing-5", amount: 0.2 }]
  },
  {
    id: "item-8",
    name: "Chicken Biryani (Shahi)",
    price: 890,
    category: "Main Course",
    description: "Fragrant basmati rice layered with spiced chicken masala, saffron and mint.",
    available: true,
    isChefSpecial: false,
    isBestSeller: true,
    variants: [{ name: "Single Port", price: 890 }, { name: "Double Share", price: 1550 }],
    image: "🍛",
    ingredients: [{ ingredientId: "ing-1", amount: 0.25 }, { ingredientId: "ing-2", amount: 0.2 }]
  },
  {
    id: "item-9",
    name: "Mughlai Paneer Reshmi",
    price: 980,
    category: "Main Course",
    description: "Paneer cubes in rich almond and cream-based royal white sauce.",
    available: true,
    isChefSpecial: true,
    isBestSeller: false,
    image: "🧈",
    ingredients: [{ ingredientId: "ing-5", amount: 0.15 }]
  },
  {
    id: "item-10",
    name: "Daal Makhni (Lentils)",
    price: 650,
    category: "Main Course",
    description: "Creamy black gram lentils slow-cooked overnight with white butter.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    image: "🍲",
    ingredients: [{ ingredientId: "ing-5", amount: 0.05 }]
  },

  // 3. Beverages
  {
    id: "item-11",
    name: "Mint Margarita",
    price: 290,
    category: "Beverages",
    description: "Chilled blend of fresh mint leaves, lime juice, ice and soda.",
    available: true,
    isChefSpecial: false,
    isBestSeller: true,
    image: "🍹",
    ingredients: []
  },
  {
    id: "item-12",
    name: "Soft Drink (Can)",
    price: 150,
    category: "Beverages",
    description: "Choice of Coca Cola, Sprite, or Fanta canned sodas.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    image: "🥤",
    ingredients: [{ ingredientId: "ing-8", amount: 1 }]
  },
  {
    id: "item-13",
    name: "Royal Sweet Lassi",
    price: 250,
    category: "Beverages",
    description: "Traditional chilled yogurt drink blended sweet and served in clay glasses.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    image: "🥛",
    ingredients: []
  },
  {
    id: "item-14",
    name: "Premium Cardamom Tea",
    price: 120,
    category: "Beverages",
    description: "Slow brewed strong tea with green cardamom pods and whole milk.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    image: "☕",
    ingredients: []
  },
  {
    id: "item-15",
    name: "Fresh Orange Juice",
    price: 350,
    category: "Beverages",
    description: "Freshly squeezed seasonal pulpy oranges served cold without water.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    image: "🍊",
    ingredients: []
  },

  // 4. Desserts
  {
    id: "item-16",
    name: "Shahi Kheer",
    price: 390,
    category: "Desserts",
    description: "Traditional milk pudding infused with pistachios, almonds, and gold leaf.",
    available: true,
    isChefSpecial: true,
    isBestSeller: true,
    image: "🍮",
    ingredients: [{ ingredientId: "ing-1", amount: 0.02 }]
  },
  {
    id: "item-17",
    name: "Gulab Jamun with Ice Cream",
    price: 350,
    category: "Desserts",
    description: "Two hot cottage cheese dumplings soaked in sugar syrup with vanilla bean.",
    available: true,
    isChefSpecial: false,
    isBestSeller: true,
    image: "🍨",
    ingredients: []
  },
  {
    id: "item-18",
    name: "Shahi Tukray",
    price: 450,
    category: "Desserts",
    description: "Crispy bread pieces soaked in condensed cream, topped with silver leaf.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    image: "🍞",
    ingredients: []
  },
  {
    id: "item-19",
    name: "Pista Kulfi Falooda",
    price: 490,
    category: "Desserts",
    description: "Traditional royal ice cream topped with sweet noodles and screwpine syrup.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    image: "🍨",
    ingredients: []
  },
  {
    id: "item-20",
    name: "Chocolate Fudge Cake",
    price: 520,
    category: "Desserts",
    description: "Rich, dense dark cocoa cake layered with Belgian chocolate fudge cream.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    image: "🍰",
    ingredients: []
  },

  // 5. Fast Food
  {
    id: "item-21",
    name: "Royal Beef Cheese Burger",
    price: 890,
    category: "Fast Food",
    description: "Handcrafted charcoal-cooked beef patty, double cheese, caramelized onions.",
    available: true,
    isChefSpecial: true,
    isBestSeller: true,
    variants: [{ name: "Single Patty", price: 890 }, { name: "Double Decker", price: 1350 }],
    image: "🍔",
    ingredients: [{ ingredientId: "ing-7", amount: 0.08 }]
  },
  {
    id: "item-22",
    name: "Zinger Crunch Burger",
    price: 690,
    category: "Fast Food",
    description: "Crispy spicy chicken breast, iceberg lettuce, special spicy mayo.",
    available: true,
    isChefSpecial: false,
    isBestSeller: true,
    variants: [{ name: "Standard", price: 690 }, { name: "With Cheese", price: 790 }],
    image: "🍗",
    ingredients: [{ ingredientId: "ing-2", amount: 0.15 }, { ingredientId: "ing-7", amount: 0.04 }]
  },
  {
    id: "item-23",
    name: "Spicy Tikka Pizza",
    price: 1150,
    category: "Fast Food",
    description: "Loaded tikka chicken, red onions, bell peppers and mozzarella cheese blend.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    variants: [{ name: "Small", price: 1150 }, { name: "Medium", price: 1750 }, { name: "Large", price: 2350 }],
    image: "🍕",
    ingredients: [{ ingredientId: "ing-2", amount: 0.25 }, { ingredientId: "ing-7", amount: 0.18 }]
  },
  {
    id: "item-24",
    name: "Club Sandwich with Fries",
    price: 750,
    category: "Fast Food",
    description: "Three-layered white bread with chicken, fried egg, cheese and crisp lettuce.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    image: "🥪",
    ingredients: [{ ingredientId: "ing-2", amount: 0.1 }]
  },
  {
    id: "item-25",
    name: "Crispy Chicken Wings",
    price: 590,
    category: "Fast Food",
    description: "Eight pieces of golden coated crisped wings glazed in spicy BBQ.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    image: "🍟",
    ingredients: [{ ingredientId: "ing-2", amount: 0.3 }]
  },

  // 6. Deals
  {
    id: "item-26",
    name: "Royal Family Platter Deal",
    price: 4999,
    category: "Deals",
    description: "Shahi Biryani + Half KG Chicken Karahi + 4 Seekh Kababs + 4 Soft Drinks + Dessert.",
    available: true,
    isChefSpecial: true,
    isBestSeller: true,
    image: "🍱",
    ingredients: [{ ingredientId: "ing-1", amount: 0.5 }, { ingredientId: "ing-2", amount: 1.2 }, { ingredientId: "ing-8", amount: 4 }]
  },
  {
    id: "item-27",
    name: "Duo Feast Deal",
    price: 2199,
    category: "Deals",
    description: "Medium Tikka Pizza + Zinger Burger + 2 Fries + 2 Soft Drinks.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    image: "🍱",
    ingredients: [{ ingredientId: "ing-2", amount: 0.4 }, { ingredientId: "ing-8", amount: 2 }]
  },
  {
    id: "item-28",
    name: "Lunch Shahi Box",
    price: 999,
    category: "Deals",
    description: "Half biryani, chicken boneless handi portion, 1 naan, soft drink can.",
    available: true,
    isChefSpecial: false,
    isBestSeller: true,
    image: "🍱",
    ingredients: [{ ingredientId: "ing-1", amount: 0.1 }, { ingredientId: "ing-2", amount: 0.25 }, { ingredientId: "ing-8", amount: 1 }]
  },
  {
    id: "item-29",
    name: "Zinger Combo Deal",
    price: 890,
    category: "Deals",
    description: "Zinger burger, large seasoned fries, cold soft drink.",
    available: true,
    isChefSpecial: false,
    isBestSeller: false,
    image: "🍱",
    ingredients: [{ ingredientId: "ing-2", amount: 0.15 }, { ingredientId: "ing-8", amount: 1 }]
  },
  {
    id: "item-30",
    name: "Sweet Delight Deal",
    price: 790,
    category: "Deals",
    description: "Two Shahi Kheer cups + One Gulab Jamun scoop combo.",
    available: false, // preloaded as out of stock
    isChefSpecial: false,
    isBestSeller: false,
    image: "🍱",
    ingredients: []
  }
];

export const INITIAL_TABLES: Table[] = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  name: `Table ${i + 1}`,
  status: i === 3 ? 'occupied' : i === 7 ? 'reserved' : i === 11 ? 'cleaning' : 'available',
  occupiedSince: i === 3 ? new Date(Date.now() - 45 * 60 * 1000).toISOString() : undefined // occupied 45m ago
}));

// Generates 10 past orders
export const generateSampleOrders = (): Order[] => {
  const paymentMethods: Array<'cash' | 'card' | 'jazzcash' | 'easypaisa' | 'bank_transfer'> = [
    'cash', 'card', 'jazzcash', 'easypaisa', 'bank_transfer'
  ];
  
  const sampleMeals = [
    { items: [{ itemId: "item-6", name: "Chicken Karahi (Royal)", variantName: "Half KG", price: 1450, quantity: 1, specialInstructions: "Medium spicy" }, { itemId: "item-11", name: "Mint Margarita", price: 290, quantity: 2, specialInstructions: "" }], subtotal: 2030 },
    { items: [{ itemId: "item-8", name: "Chicken Biryani (Shahi)", variantName: "Double Share", price: 1550, quantity: 1, specialInstructions: "Extra raita" }, { itemId: "item-12", name: "Soft Drink (Can)", price: 150, quantity: 2, specialInstructions: "Ice cold" }], subtotal: 1850 },
    { items: [{ itemId: "item-26", name: "Royal Family Platter Deal", price: 4999, quantity: 1, specialInstructions: "" }], subtotal: 4999 },
    { items: [{ itemId: "item-21", name: "Royal Beef Cheese Burger", variantName: "Double Decker", price: 1350, quantity: 2, specialInstructions: "No tomatoes" }, { itemId: "item-25", name: "Crispy Chicken Wings", price: 590, quantity: 1, specialInstructions: "Extra dip" }], subtotal: 3290 },
    { items: [{ itemId: "item-1", name: "Chicken Seekh Kabab", price: 950, quantity: 2, specialInstructions: "Served with green chutney" }], subtotal: 1900 },
    { items: [{ itemId: "item-7", name: "Mutton Handi (Clay Pot)", price: 1950, quantity: 1, specialInstructions: "" }, { itemId: "item-16", name: "Shahi Kheer", price: 390, quantity: 3, specialInstructions: "" }], subtotal: 3120 }
  ];

  const list: Order[] = [];
  const baseTime = Date.now();

  for (let i = 0; i < 10; i++) {
    const meal = sampleMeals[i % sampleMeals.length];
    const discountValue = i % 3 === 0 ? Number((meal.subtotal * 0.1).toFixed(0)) : 0;
    const subtotal = meal.subtotal;
    const gstAmount = Number(((subtotal - discountValue) * 0.16).toFixed(0));
    const serviceChargeAmount = Number(((subtotal - discountValue) * 0.05).toFixed(0));
    const total = subtotal - discountValue + gstAmount + serviceChargeAmount;

    // spread across past week
    const timeOffset = (9 - i) * 1.2 * 24 * 60 * 60 * 1000 + (i * 30 * 60 * 1000); // spread across 10 days
    const orderTime = new Date(baseTime - timeOffset).toISOString();

    const waiter = INITIAL_STAFF[3]; // zain ali

    list.push({
      id: `ord-${1000 + i}`,
      invoiceNo: `INV-${2026052200 + i}`,
      tableId: (i % 15) + 1,
      items: meal.items,
      subtotal,
      discountType: 'fixed',
      discountValue,
      gstEnabled: true,
      gstAmount,
      serviceChargePercent: 5,
      serviceChargeAmount,
      total,
      status: 'paid',
      paymentMethod: paymentMethods[i % paymentMethods.length],
      paymentAmountPaid: total + (i % 2 === 0 ? 500 : 0),
      paymentChange: i % 2 === 0 ? 500 : 0,
      createdAt: orderTime,
      updatedAt: orderTime,
      waiterId: waiter.id,
      waiterName: waiter.name
    });
  }

  return list;
};
