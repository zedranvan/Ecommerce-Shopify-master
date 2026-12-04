/**
 * Seed script: 1 admin + 12 shops + products + events. All images from Unsplash.
 * Run: cd backend && node scripts/seed.js (MongoDB must be running, DB_URL in config/.env)
 */

const path = require("path");
const fs = require("fs");
require("dotenv").config({ path: path.join(__dirname, "../config/.env") });
const mongoose = require("mongoose");

const User = require("../model/user");
const Shop = require("../model/shop");
const Product = require("../model/product");
const Event = require("../model/event");

const MINI_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

async function ensureUploadsDir() {
  const uploadsDir = path.join(__dirname, "../uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log("  - Created uploads/ directory");
  }
}

// ---------- 12 shops (avatars from Unsplash) ----------
const SHOPS = [
  { name: "Tech & Gadgets Store", email: "seller1@example.com", password: "seller123", description: "Electronics, laptops, phones and accessories", address: "123 Tech Ave, New York, NY", phone: 13800138001, zip: 10001, avatar: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=150&q=80" },
  { name: "Fashion & Apparel", email: "seller2@example.com", password: "seller123", description: "Clothing, shoes and lifestyle", address: "456 Fashion St, Los Angeles, CA", phone: 13800138002, zip: 90001, avatar: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=150&q=80" },
  { name: "Apple Style Store", email: "seller3@example.com", password: "seller123", description: "Premium Apple products and accessories", address: "789 Orchard Rd, San Francisco, CA", phone: 13800138003, zip: 94102, avatar: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=150&q=80" },
  { name: "Sound & Gaming Hub", email: "seller4@example.com", password: "seller123", description: "Headphones, speakers, gaming gear", address: "321 Music Blvd, Seattle, WA", phone: 13800138004, zip: 98101, avatar: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=150&q=80" },
  { name: "Home & Living", email: "seller5@example.com", password: "seller123", description: "Furniture, lamps, home decor", address: "555 Home Dr, Chicago, IL", phone: 13800138005, zip: 60601, avatar: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=150&q=80" },
  { name: "Book Haven", email: "seller6@example.com", password: "seller123", description: "Books, stationery, gifts", address: "888 Read St, Boston, MA", phone: 13800138006, zip: 02101, avatar: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=150&q=80" },
  { name: "Sport & Outdoors", email: "seller7@example.com", password: "seller123", description: "Sports wear, shoes, outdoor gear", address: "222 Sport Way, Denver, CO", phone: 13800138007, zip: 80201, avatar: "https://images.unsplash.com/photo-1461896836934- voices-4c8aedc5f9e0?auto=format&fit=crop&w=150&q=80" },
  { name: "Watch & Jewelry", email: "seller8@example.com", password: "seller123", description: "Watches, jewelry, accessories", address: "777 Luxury Ln, Miami, FL", phone: 13800138008, zip: 33101, avatar: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=150&q=80" },
  { name: "Daily Essentials", email: "seller9@example.com", password: "seller123", description: "Bags, mugs, everyday items", address: "999 Main St, Austin, TX", phone: 13800138009, zip: 73301, avatar: "https://images.unsplash.com/photo-1604719314656-5d28a2d9370f?auto=format&fit=crop&w=150&q=80" },
  { name: "Mobile & Tablets Pro", email: "seller10@example.com", password: "seller123", description: "Smartphones, tablets, cases", address: "111 Mobile Pl, Dallas, TX", phone: 13800138010, zip: 75201, avatar: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=150&q=80" },
  { name: "Cosmetics & Care", email: "seller11@example.com", password: "seller123", description: "Skincare, makeup, body care", address: "333 Beauty Ave, Phoenix, AZ", phone: 13800138011, zip: 85001, avatar: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=150&q=80" },
  { name: "Pet Care Store", email: "seller12@example.com", password: "seller123", description: "Pet food, toys, accessories", address: "666 Paw St, Portland, OR", phone: 13800138012, zip: 97201, avatar: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=150&q=80" },
];

// Fix seller7 avatar URL
SHOPS[6].avatar = "https://images.unsplash.com/photo-1461896836934-4c8aedc5f9e0?auto=format&fit=crop&w=150&q=80";

// ---------- Products: unique name, full description, Unsplash image each ----------
const PRODUCTS = [
  { name: "MacBook Pro 14\" M2 Pro 256GB SSD 10-core GPU Space Gray", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80", price: 1299, discount: 1199, description: "Apple M2 Pro chip, 12-core CPU, 10-core GPU, 16GB unified memory. 14.2\" Liquid Retina XDR display with ProMotion. Three Thunderbolt 4 ports, MagSafe 3, up to 17 hours battery. Ideal for pro creative work and development." },
  { name: "iPhone 15 Pro 256GB Natural Titanium", category: "Mobile and Tablets", image: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=400&q=80", price: 999, discount: 929, description: "A17 Pro chip, 6.1\" Super Retina XDR display, 48MP main camera with 5x optical zoom. Aerospace-grade titanium design, customizable Action button. USB-C charging, up to 20 hours video playback. IP68 water and dust resistant." },
  { name: "Men's Business Casual Watch Stainless Steel Blue Dial", category: "Others", image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=400&q=80", price: 189, discount: 149, description: "316L stainless steel case and band, scratch-resistant sapphire crystal. Japanese quartz movement, accurate timekeeping. 50m water resistant. Classic three-hand design for office and casual wear. Includes leather strap." },
  { name: "Cushioned Running Shoes Unisex All Sizes", category: "Shoes", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80", price: 299, discount: 239, description: "EVA and rubber midsole for excellent cushioning on long runs. Breathable mesh upper, secure fit. Durable rubber outsole for road and track. Unisex, sizes 36-46. Multiple colors available." },
  { name: "Gaming Headset 7.1 Surround Detachable Mic", category: "Music and Gaming", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80", price: 399, discount: 319, description: "50mm drivers, rich bass and wide soundstage. 7.1 virtual surround for accurate positional audio. Detachable noise-cancelling mic. Memory foam ear cushions for long sessions. Works with PC, PS, Xbox, and mobile." },
  { name: "True Wireless Earbuds Active Noise Cancelling Long Battery", category: "Mobile and Tablets", image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=400&q=80", price: 199, discount: 159, description: "Hybrid ANC for quieter commutes and work. Up to 6 hours per earbud, 24 hours with case. Bluetooth 5.2, stable connection, low latency. Touch controls and voice assistant. IPX4 water resistant. Multiple colors." },
  { name: "Mechanical Keyboard Cherry MX Blue 104-Key N-Key Rollover", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=400&q=80", price: 349, discount: 279, description: "Cherry MX Blue switches, tactile feedback. PBT double-shot keycaps, durable. Full N-key rollover for gaming and typing. Aluminum frame, floating keys. White backlight, adjustable. Detachable USB-C cable." },
  { name: "Quick-Dry Sports T-Shirt Men and Women", category: "Clothes", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=400&q=80", price: 89, discount: 69, description: "Polyester and spandex blend, wicks sweat and dries fast. Flatlock seams, minimal chafing. Sizes XS-XXL, multiple colors. Machine washable. For running, gym, yoga, or casual wear." },
  { name: "LED Desk Lamp Eye-Care Flicker-Free 3-Level Dimming", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1534073828943-f801091bb18c?auto=format&fit=crop&w=400&q=80", price: 129, discount: 99, description: "AA-grade illumination, low blue light, flicker-free for comfortable reading. Three brightness and color temperature levels. Adjustable metal arm. Touch switch with memory. One-year warranty." },
  { name: "JavaScript: The Definitive Guide 7th Edition", category: "Others", image: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&w=400&q=80", price: 99, discount: 79, description: "Authoritative guide covering ES6+, async, modules, and performance. For developers who want to go deeper. Clear print, code samples available online. A solid desk reference." },
  { name: "Aluminum Phone Stand Adjustable Angle Desktop", category: "Accessories", image: "https://images.unsplash.com/photo-1586105251261-72a756613a01?auto=format&fit=crop&w=400&q=80", price: 49, discount: 39, description: "Aircraft-grade aluminum, sturdy and durable. 360° tilt adjustment for video and video calls. Non-slip base, desk-friendly. Fits phones and tablets. Folds flat for travel." },
  { name: "Ceramic Mug 350ml Multiple Colors", category: "Gifts", image: "https://images.unsplash.com/photo-1514228742587-6b1558fbed20?auto=format&fit=crop&w=400&q=80", price: 59, discount: 45, description: "High-fire ceramic, easy to clean, odor-free. 350ml capacity for coffee, tea, or milk. Comfortable grip, smooth rim. Multiple colors, gift box included. Optional logo customization." },
  { name: "Business Backpack 15.6\" Laptop Compartment Water-Resistant", category: "Accessories", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80", price: 259, discount: 199, description: "Dedicated laptop sleeve fits 15.6\" devices, plus tablet and documents. Water-resistant coating. Multiple pockets for keys, cards, power bank. Ventilated back panel, adjustable straps. Business and casual use." },
  { name: "iPad Air 5th Gen 64GB WiFi Starlight", category: "Mobile and Tablets", image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=400&q=80", price: 4799, discount: 4399, description: "M1 chip, 10.9\" Liquid Retina display, P3 wide color and True Tone. 64GB storage for study, streaming, and light work. USB-C, compatible with keyboard and Apple Pencil (sold separately). Up to 10 hours battery." },
  { name: "USB-C Hub 7-in-1 HDMI SD Card Reader", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?auto=format&fit=crop&w=400&q=80", price: 199, discount: 159, description: "1x USB-C power, 2x USB 3.0, HDMI 4K@60Hz, SD/TF reader, Gigabit Ethernet. Aluminum chassis. Plug and play for Mac/Windows laptops and tablets. Keeps desk tidy." },
  { name: "Wireless Silent Mouse 2.4G Ergonomic", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=400&q=80", price: 79, discount: 59, description: "Quiet clicks for library and office. Ergonomic shape, comfortable grip. 2.4G receiver, about 18 months battery. Adjustable DPI. Multiple colors." },
  { name: "Genuine Leather Bifold Wallet Multiple Card Slots", category: "Accessories", image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=400&q=80", price: 169, discount: 129, description: "Full-grain leather, develops a patina over time. Card slots, bill compartment, and coin pocket. Slim profile for pocket or bag. Sturdy stitching and snap closure. Gift box included." },
  { name: "TPE Yoga Mat 6mm Non-Slip Double-Sided Texture", category: "Others", image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=400&q=80", price: 79, discount: 59, description: "Eco-friendly TPE, odor-free and recyclable. 6mm thickness, good cushioning, lies flat. Non-slip on both sides even when sweaty. 183x61cm. Includes carry strap. Multiple colors." },
  { name: "Polarized Sunglasses UV400 Protection", category: "Accessories", image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=400&q=80", price: 149, discount: 119, description: "UV400 protection. Polarized lenses reduce glare for driving and outdoors. Lightweight TR90 frame. Unisex styles and colors. Includes case and cloth." },
  { name: "Stainless Steel Insulated Bottle 500ml One-Touch Lid", category: "Gifts", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=80", price: 89, discount: 69, description: "304 stainless steel, keeps hot 6 hours and cold 12 hours. One-touch open, leak-proof. 500ml for commute and gym. Multiple colors, optional engraving." },
  { name: "A5 Ring Notebook 3 Refill Packs", category: "Others", image: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=400&q=80", price: 45, discount: 35, description: "A5 ring binder with 3 ruled refills, about 240 sheets. Smooth, bleed-resistant paper. Add or remove pages as needed. Simple cover, multiple colors. For students and office." },
  { name: "Portable Bluetooth Speaker Stereo Waterproof", category: "Music and Gaming", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=400&q=80", price: 199, discount: 159, description: "Dual drivers, enhanced bass, great for outdoors. IPX7 waterproof. Bluetooth 5.0. Up to 12 hours playtime, hands-free calls. Compact with carry strap." },
  { name: "Classic Canvas Sneakers White Sole Unisex", category: "Shoes", image: "https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=400&q=80", price: 249, discount: 189, description: "Timeless sneaker style, white sole with colored accents. Rubber outsole, breathable lining. Sizes 35-44 unisex. For everyday wear, campus, light sports. Multiple colors." },
  { name: "Down Jacket 90% White Duck Down Hooded", category: "Clothes", image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=400&q=80", price: 499, discount: 399, description: "90% white duck down, warm and lightweight. Wind and water-resistant shell. Adjustable hood. Plenty of pockets. Sizes S-XXL, multiple colors. Machine washable per label." },
  { name: "Desktop Organizer Multi-Compartment Pen Cable", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1507925921958-8a62f3d1a50d?auto=format&fit=crop&w=400&q=80", price: 59, discount: 45, description: "Compartments for pens, sticky notes, paper clips, USB drives, cables. PP material, durable. Minimal design. Approx 25x15x10cm, space-saving." },
  { name: "Smart Fitness Band Heart Rate Sleep Steps Notifications", category: "Mobile and Tablets", image: "https://images.unsplash.com/photo-1576243345690-4e4b79b63288?auto=format&fit=crop&w=400&q=80", price: 129, discount: 99, description: "Real-time heart rate, sleep tracking, step count. Call, SMS, and app alerts. Up to 7 days battery, magnetic charging. 1.47\" color touchscreen. 50m water resistant. Works with iOS and Android." },
  { name: "Laptop Sleeve 13-14\" Shock-Absorbent", category: "Accessories", image: "https://images.unsplash.com/photo-1585858222932-68263b2af7b5?auto=format&fit=crop&w=400&q=80", price: 69, discount: 52, description: "Fits 13-14\" laptops, soft interior. Lightweight protection for commute. Smooth zipper, side pocket for charger and mouse. Slim profile, fits inside backpack. Multiple colors." },
  { name: "24\" IPS Monitor 75Hz Low Blue Light", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=400&q=80", price: 699, discount: 599, description: "24\" IPS 1920x1080, 75Hz. Low blue light, flicker-free for long work sessions. HDMI and VGA. Narrow bezel, VESA mountable. One-year warranty." },
  { name: "Hand Cream Gift Set 3-Pack Assorted Scents", category: "Cosmetics and Body Care", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=400&q=80", price: 79, discount: 59, description: "Three scents: rose, shea butter, grapefruit. Rich, non-greasy formula. For dry hands in winter or daily care. Gift box. See package for expiry." },
  { name: "Pet Double Bowl Stainless Steel Non-Slip Base", category: "Pet Care", image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=400&q=80", price: 49, discount: 39, description: "Dual bowls for food and water. 304 stainless, easy to clean and chew-resistant. Non-slip base. For small to medium dogs and cats. Dishwasher safe (bowls only)." },
  { name: "Dell XPS 13 Thin & Light 13.4\" 512GB", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=400&q=80", price: 8999, discount: 8299, description: "13th Gen Intel Core i7, 16GB RAM, 512GB SSD. 13.4\" 3.5K OLED touchscreen. About 1.2kg, metal chassis. Dual Thunderbolt 4, WiFi 6E. For business and creative work, up to 12 hours battery." },
  { name: "Samsung Galaxy S24 256GB Graphite", category: "Mobile and Tablets", image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=80", price: 5299, discount: 4899, description: "Snapdragon 8 Gen 3, 6.2\" Dynamic AMOLED 2X 120Hz. 50MP main + telephoto + ultra-wide, AI photo tools. 256GB. IP68, 25W fast charge. One UI 6. Graphite, violet and more." },
  { name: "Women's Fashion Watch Milanese Strap Rose Gold", category: "Others", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80", price: 299, discount: 239, description: "Rose gold Milanese band, comfortable and breathable. Mineral glass, scratch-resistant. Japanese movement. 30m water resistant. Minimal dial with crystal accents. Extra strap included." },
  { name: "Trail Hiking Shoes Grip Breathable", category: "Shoes", image: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=400&q=80", price: 459, discount: 369, description: "Deep-lug rubber outsole for trails and light mud. Mesh and synthetic upper, breathable and supportive. Cushioned midsole for long hikes. Men's and women's sizes. For hiking and camping." },
  { name: "Condenser Mic Cardioid USB Plug & Play", category: "Music and Gaming", image: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=400&q=80", price: 299, discount: 249, description: "Cardioid pattern reduces side and rear noise. USB, works with PC/Mac. Built-in monitoring, low latency. Metal grille, pop filter. For streaming, recording, and video calls. Includes stand and Type-C cable." },
  { name: "Fitness Band 8 NFC Blood Oxygen Sleep", category: "Mobile and Tablets", image: "https://images.unsplash.com/photo-1576243345690-4e4b79b63288?auto=format&fit=crop&w=400&q=80", price: 249, discount: 219, description: "1.62\" AMOLED, NFC for access and transit. SpO2, heart rate, sleep, stress. 110+ sports modes, 5ATM waterproof. Up to 16 days battery. Notifications. Android and iOS." },
  { name: "Logitech K380 Multi-Device Bluetooth Keyboard", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1541140532154-b024d705b90a?auto=format&fit=crop&w=400&q=80", price: 199, discount: 169, description: "Bluetooth, pairs up to 3 devices, one-key switch. Rounded keys, quiet typing. Two AA batteries, about 2 years. Windows/Mac/iOS/Android. Multiple colors." },
  { name: "Men's Cotton Long-Sleeve Shirt Business Casual", category: "Clothes", image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=80", price: 199, discount: 159, description: "100% cotton, breathable. Classic collar and cut for office or casual. Sizes S-XXL, multiple colors. Machine washable." },
  { name: "Motion Sensor Night Light USB Rechargeable", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f7822?auto=format&fit=crop&w=400&q=80", price: 39, discount: 29, description: "PIR motion sensor, turns on when you approach, off after delay. USB rechargeable, about 30 days. Soft light for night. Stick or stand, for bedroom, hallway, closet. Adjustable brightness." },
  { name: "Python Crash Course 2nd Edition", category: "Others", image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80", price: 89, discount: 72, description: "Beginner-friendly, from setup to projects. Covers lists, dicts, classes, files, testing, Django intro. Python 3, hands-on examples. Code downloads included." },
  { name: "Car Vent Phone Mount Gravity Holder", category: "Accessories", image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=400&q=80", price: 59, discount: 45, description: "Clips to vent, keeps view clear. Gravity grip, auto tightens. Fits 4-7\" phones, portrait or landscape. 360° rotation. Alloy and silicone, secure and gentle. For navigation and calls." },
  { name: "Glass Pitcher 1.2L With Measure Marks", category: "Gifts", image: "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=400&q=80", price: 45, discount: 35, description: "Borosilicate glass, heat and cold safe. 1.2L, marked for portions. Leak-proof lid, great for infusions. Easy to clean. For home and office. Lid doubles as cup." },
  { name: "Canvas Tote Bag Large Foldable", category: "Accessories", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80", price: 79, discount: 59, description: "Heavy-duty canvas, roomy. Interior and side pockets for umbrella, bottle. Folds for travel. Adjustable strap, shoulder or crossbody. Multiple colors." },
  { name: "Tablet 11.5\" Paper-Like Display 128GB", category: "Mobile and Tablets", image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=400&q=80", price: 2499, discount: 2299, description: "11.5\" paper-like matte display, easy on eyes and great for writing. 128GB. Quad speakers. Stylus and keyboard optional. For notes, reading, light work. About 11 hours battery." },
  { name: "Type-C to HDMI Adapter 4K 60Hz", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?auto=format&fit=crop&w=400&q=80", price: 89, discount: 69, description: "Type-C to HDMI, 4K@60Hz. Works with MacBook, iPad, Android. Plug and play, no drivers. Aluminum body. Cable about 18cm." },
  { name: "Logitech MX Master 3S Wireless Mouse", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=400&q=80", price: 699, discount: 599, description: "Ergonomic shape for long use. 8000 DPI, precise and quiet. Flow across computers. Thumb scroll. USB + Bluetooth. About 70 days battery. For design and office." },
  { name: "Leather Belt Men's Auto Buckle Black", category: "Accessories", image: "https://images.unsplash.com/photo-1624222247344-550fb60583c2?auto=format&fit=crop&w=400&q=80", price: 129, discount: 99, description: "Full-grain leather, soft finish. Auto buckle. Width about 3.5cm. Multiple holes. Black, gift box. One-year warranty." },
  { name: "Jump Rope Ball Bearing Adjustable Length Counter", category: "Others", image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=400&q=80", price: 35, discount: 26, description: "Ball bearing, smooth spin. Length adjustable. Built-in counter. PVC rope, durable. For home workout, fitness tests, cardio." },
  { name: "Kids Sunglasses UV Protection Lightweight", category: "Accessories", image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=400&q=80", price: 59, discount: 45, description: "UV400 for kids' eyes. Flexible TR90 frame. Lightweight. Fun shapes and colors. Ages 3-12. Pouch and lanyard included." },
  { name: "Stainless Steel Food Jar 500ml Insulated", category: "Gifts", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=80", price: 99, discount: 79, description: "304 stainless, for porridge, eggs, or keeping meals warm. 500ml, folding spoon included. Leak-proof, 6h hot or cold. For lunch and baby food. Multiple colors." },
  { name: "2024 Weekly Planner A5", category: "Others", image: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=400&q=80", price: 55, discount: 42, description: "2024 weekly layout, one week per spread, with monthly view and notes. Thick, bleed-resistant paper. Hard cover. A5, portable." },
  { name: "JBL Portable Speaker Bass Boost Party", category: "Music and Gaming", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=400&q=80", price: 299, discount: 249, description: "Dual passive radiators, strong bass. IPX7 waterproof for pool and outdoors. Bluetooth 5.1, TWS link. About 12 hours. Multiple colors, strap included." },
  { name: "Canvas Sneakers Unisex Multiple Colors", category: "Shoes", image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=400&q=80", price: 199, discount: 159, description: "Classic canvas style, rubber sole. Breathable upper. Sizes 36-44 unisex. Multiple colors. For campus, travel, everyday." },
  { name: "Cashmere Blend Scarf Winter Colors", category: "Clothes", image: "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=400&q=80", price: 159, discount: 129, description: "Cashmere and wool blend, soft and warm. About 180x70cm. Multiple colors, unisex. Machine wash gentle, lay flat to dry." },
  { name: "Monitor Arm Mount Adjustable Cable Management", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=400&q=80", price: 199, discount: 159, description: "Fits 17-27\" monitors, up to 9kg. Height, tilt, swivel. Clamp or grommet. Cable channel. Metal build, stable." },
  { name: "Kindle Paperwhite 32GB E-Reader", category: "Mobile and Tablets", image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80", price: 998, discount: 898, description: "6\" 300ppi glare-free screen. 32GB for thousands of books. Built-in light. Waterproof for bath and beach. Weeks of battery. For avid readers." },
  { name: "3-in-1 Charging Cable Fast Charge 1m", category: "Accessories", image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=400&q=80", price: 49, discount: 39, description: "Type-C, Lightning, Micro USB in one cable. PD fast charge and data. 1m braided nylon. For travel and multi-device charging." },
  { name: "Aromatherapy Diffuser USB Night Light", category: "Gifts", image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=80", price: 79, discount: 59, description: "USB powered, add essential oils. Ultrasonic, quiet. Soft night light, adjustable. 300ml tank, about 8h. For bedroom and office. Multiple colors." },
  { name: "Leather Key Holder Card Slots Unisex", category: "Accessories", image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=400&q=80", price: 69, discount: 52, description: "Genuine leather, compact. Holds keys, 2-3 cards. Durable clasp. Multiple colors, gift box." },
  { name: "Foam Roller Yoga Fitness Muscle Recovery", category: "Others", image: "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?auto=format&fit=crop&w=400&q=80", price: 59, discount: 45, description: "High-density EPP foam. Textured surface for fascia and muscle release. For recovery, desk workers, yoga. About 60x15cm. Multiple colors." },
  { name: "Heating Eye Mask Fragrance-Free 12 Pack", category: "Cosmetics and Body Care", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=400&q=80", price: 45, discount: 35, description: "Warms to about 40°C, 10 minutes. Fragrance-free, gentle on eyes. For eye strain, travel, nap. 12 single-use masks." },
  { name: "Pet Grooming Brush Deshedding Massage", category: "Pet Care", image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=400&q=80", price: 35, discount: 26, description: "Comb and massage in one, removes loose fur. For medium to long coats. Easy-grip handle, one-touch clean. Durable, easy to wash." },
  { name: "ASUS VivoBook 15 15.6\" Thin Laptop", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=400&q=80", price: 3999, discount: 3599, description: "Intel Core i5, 16GB RAM, 512GB SSD. 15.6\" 1080P narrow bezel. About 1.7kg, full ports. For students and office. About 8 hours. Multiple colors." },
  { name: "Android Flagship Phone 256GB Dual SIM", category: "Mobile and Tablets", image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=80", price: 3999, discount: 3699, description: "Flagship chipset, 6.78\" 2K curved display. 50MP main and periscope. 256GB. 100W charging, 5000mAh. Multiple finishes." },
  { name: "Sports Smartwatch 50+ Modes SpO2 GPS", category: "Others", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80", price: 399, discount: 329, description: "1.43\" AMOLED. 50+ sports, GPS. SpO2, heart rate, sleep, stress. 5ATM, swim-proof. About 14 days battery. Android and iOS. Interchangeable bands." },
  { name: "Basketball Shoes High-Top Cushion Indoor Outdoor", category: "Shoes", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80", price: 599, discount: 479, description: "High-top support. Cushioned midsole. Rubber outsole for indoor and outdoor. Breathable upper. Men's sizes and colors. For training and games." },
  { name: "In-Ear Monitor Headphones High-Resolution", category: "Music and Gaming", image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=400&q=80", price: 299, discount: 249, description: "Dual driver, balanced sound. For music and monitoring. Detachable cable with mic. Multiple ear tips. Carrying case included." },
  { name: "Mid-Range Smartphone 256GB 200MP", category: "Mobile and Tablets", image: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=400&q=80", price: 1999, discount: 1799, description: "6.67\" 1.5K 120Hz. 200MP main. 256GB. 120W fast charge, 5000mAh. IP68. For students and family. Multiple colors." },
  { name: "Razer Mechanical Keyboard Green Switch RGB", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=400&q=80", price: 599, discount: 499, description: "Razer Green switches, tactile. Chroma RGB backlight. Full N-key rollover, macro. Detachable wrist rest. For gaming and typing. Detachable USB cable." },
  { name: "Fleece Zip-Up Jacket Unisex Hooded", category: "Clothes", image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=400&q=80", price: 169, discount: 129, description: "Soft fleece, zip and hood. Sizes XS-XXL unisex. Multiple colors. For outdoor and commute. Machine washable." },
  { name: "Monitor Light Bar Asymmetric No Screen Glare", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1534073828943-f801091bb18c?auto=format&fit=crop&w=400&q=80", price: 199, discount: 159, description: "Asymmetric light, illuminates desk not screen. Adjustable color and brightness. USB, clips on monitor. For night work and study. Metal body, one-year warranty." },
  { name: "Principles of Economics Mankiw 8th Ed", category: "Others", image: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&w=400&q=80", price: 128, discount: 99, description: "Classic intro to economics, 8th edition. Clear principles, real-world examples. For business majors and self-study. Full problem sets and extensions." },
  { name: "Power Bank 20000mAh Dual Port Fast Charge", category: "Accessories", image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=400&q=80", price: 129, discount: 99, description: "20000mAh, dual USB, 22.5W fast charge. Powers phones, tablets, laptops. LED display. Flight compliant. Type-C cable included. Multiple colors." },
  { name: "Glass Tumblers Set of 4 350ml", category: "Gifts", image: "https://images.unsplash.com/photo-1514228742587-6b1558fbed20?auto=format&fit=crop&w=400&q=80", price: 59, discount: 45, description: "Borosilicate glass, 4-pack, about 350ml each. Clear, easy to clean. For juice, milk, drinks. Dishwasher safe." },
  { name: "Crossbody Bag Small Unisex", category: "Accessories", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80", price: 139, discount: 109, description: "Compact, fits phone, wallet, keys, small umbrella. Shoulder or crossbody, adjustable strap. Durable fabric, multiple pockets. Multiple colors. For commute and short trips." },
  { name: "Tablet 12.7\" 2.8K 144Hz 256GB", category: "Mobile and Tablets", image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=400&q=80", price: 2299, discount: 1999, description: "12.7\" 2.8K 144Hz display. 256GB. Quad speakers. 10200mAh battery. Optional keyboard and stylus. For media, study, light work." },
  { name: "Thunderbolt 3 Dock Dual 4K HDMI", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?auto=format&fit=crop&w=400&q=80", price: 499, discount: 399, description: "Thunderbolt 3, dual HDMI 4K@60Hz. USB 3.0, SD reader, Gigabit Ethernet, PD. Aluminum. Mac/Windows. For multi-monitor and pro workflow." },
  { name: "Vertical Ergonomic Mouse Wireless", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=400&q=80", price: 149, discount: 119, description: "Vertical grip to ease wrist strain. 2.4G wireless, about 6 months battery. Adjustable DPI. Left-hand version available. For office and RSI prevention." },
  { name: "Leather Belt Pin Buckle Brown", category: "Accessories", image: "https://images.unsplash.com/photo-1624222247344-550fb60583c2?auto=format&fit=crop&w=400&q=80", price: 159, discount: 129, description: "Full-grain leather, pin buckle. Classic brown. Width about 3.5cm. Multiple holes. Gift box. One-year warranty." },
  { name: "Resistance Bands Set 5 Levels Fitness Yoga", category: "Others", image: "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?auto=format&fit=crop&w=400&q=80", price: 45, discount: 35, description: "5 resistance levels. For legs, arms, back, yoga. Latex, durable. Storage bag and guide included. Great for home workouts." },
  { name: "Moisturizing Face Cream 50ml Sensitive Skin", category: "Cosmetics and Body Care", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=400&q=80", price: 89, discount: 69, description: "Gentle formula, rich but non-greasy. For dry and sensitive skin. 50ml, day and night. Fragrance-free. See package for expiry." },
  { name: "Pet Automatic Feeder 2.5L Timer", category: "Pet Care", image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=400&q=80", price: 199, discount: 159, description: "2.5L hopper, 1-4 meals per day, portion control. For short trips and scheduled feeding. Keeps kibble dry. AC + battery backup. For small to medium pets." },
];

// ---------- Events (with images) ----------
const EVENTS = [
  { name: "Tech Flash Sale", description: "Limited time on laptops, phones and accessories.", category: "Computers and Laptops", image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80", originalPrice: 299, discountPrice: 199, stock: 100 },
  { name: "Fashion Weekend", description: "Up to 30% off on clothing and shoes.", category: "Clothes", image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80", originalPrice: 89, discountPrice: 59, stock: 80 },
  { name: "Gaming Gear Deal", description: "Headsets and keyboards at best price.", category: "Music and Gaming", image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80", originalPrice: 149, discountPrice: 99, stock: 60 },
  { name: "Home & Living Sale", description: "Lamps, mugs and desk items.", category: "Gifts", image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=600&q=80", originalPrice: 49, discountPrice: 34, stock: 120 },
  { name: "Mobile Week", description: "Phones and tablets with free shipping.", category: "Mobile and Tablets", image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80", originalPrice: 699, discountPrice: 599, stock: 50 },
];

async function run() {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(process.env.DB_URL);
  console.log("Connected. Seeding data...\n");

  await ensureUploadsDir();

  // 1. Admin
  let admin = await User.findOne({ email: "admin@example.com" }).select("+password");
  if (!admin) {
    admin = await User.create({
      name: "Admin",
      email: "admin@example.com",
      password: "admin123",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
      role: "Admin",
    });
    console.log("  - Admin created: admin@example.com / admin123");
  } else {
    admin.password = "admin123";
    await admin.save();
    console.log("  - Admin password reset: admin@example.com / admin123");
  }

  // Test customer (user) for frontend login
  let customer = await User.findOne({ email: "user@example.com" }).select("+password");
  if (!customer) {
    await User.create({
      name: "Test User",
      email: "user@example.com",
      password: "user123",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
      role: "user",
    });
    console.log("  - Test customer created: user@example.com / user123");
  } else {
    customer.password = "user123";
    await customer.save();
    console.log("  - Customer password reset: user@example.com / user123");
  }

  // 2. Twelve shops: create or reset password so seller1@example.com … / seller123 always works
  const createdShops = [];
  for (const s of SHOPS) {
    let shop = await Shop.findOne({ email: s.email }).select("+password");
    if (!shop) {
      shop = await Shop.create({
        name: s.name,
        email: s.email,
        password: s.password,
        description: s.description,
        address: s.address,
        phoneNumber: s.phone,
        zipCode: s.zip,
        avatar: s.avatar,
      });
      createdShops.push(shop);
    } else {
      shop.password = s.password;
      await shop.save();
    }
  }
  console.log("  - Shops ready: seller1@example.com … seller12@example.com / seller123");

  const allShops = await Shop.find({}).lean();
  const shopList = allShops.map((s) => {
    const o = { ...s };
    delete o.password;
    return o;
  });

  // Clear existing products and events so only English data remains
  const deletedProducts = await Product.deleteMany({});
  const deletedEvents = await Event.deleteMany({});
  console.log(`  - Cleared ${deletedProducts.deletedCount} existing product(s) and ${deletedEvents.deletedCount} event(s).`);

  // 3. Products: unique name, full description, one image each; assigned to shops in turn
  let productsCreated = 0;
  for (let i = 0; i < PRODUCTS.length; i++) {
    const p = PRODUCTS[i];
    const shop = shopList[i % shopList.length];
    const exists = await Product.findOne({ name: p.name, shopId: shop._id.toString() });
    if (exists) continue;
    await Product.create({
      name: p.name,
      description: p.description,
      category: p.category,
      originalPrice: p.price,
      discountPrice: p.discount,
      stock: 40 + (i % 25),
      images: [p.image],
      shopId: shop._id.toString(),
      shop,
      sold_out: Math.floor(Math.random() * 35),
    });
    productsCreated++;
  }
  console.log(`  - Created ${productsCreated} product(s). All product info is in English with Unsplash images.`);

  // 4. Events: each assigned to a shop, with image
  const eventImage = "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80";
  for (let i = 0; i < EVENTS.length; i++) {
    const e = EVENTS[i];
    const shop = shopList[i % shopList.length];
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + 14);
    await Event.create({
      name: e.name,
      description: e.description,
      category: e.category,
      start_Date: start,
      Finish_Date: end,
      status: "Running",
      originalPrice: e.originalPrice,
      discountPrice: e.discountPrice,
      stock: e.stock,
      images: [e.image || eventImage],
      shopId: shop._id.toString(),
      shop,
    });
  }
  console.log(`  - Created up to ${EVENTS.length} event(s).`);

  console.log("\nSeed completed.");
  console.log("  - Admin: admin@example.com / admin123");
  console.log("  - Customer: user@example.com / user123");
  console.log("  - Sellers: seller1@example.com … seller12@example.com / seller123");
  await mongoose.connection.close();
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
