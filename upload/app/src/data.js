export const PICS = [require('../assets/p0.png'), require('../assets/p1.png'), require('../assets/p2.png'), require('../assets/p3.png'), require('../assets/p4.png'), require('../assets/p5.png'), require('../assets/p6.png'), require('../assets/p7.png'), require('../assets/p8.png')];
export const PACKS = [
  { id: 'portrait', cat: 'Portrait', name: 'Portrait Session', price: 12000, info: '1 hour, 15 edited photos', pic: 0 },
  { id: 'family', cat: 'Portrait', name: 'Family Story', price: 22000, info: '2 hours, 35 edited photos', pic: 4 },
  { id: 'wedding', cat: 'Wedding', name: 'Wedding Coverage', price: 85000, info: '8 hours, 300 edited photos', pic: 1 },
  { id: 'event', cat: 'Event', name: 'Event Coverage', price: 40000, info: '4 hours, 120 edited photos', pic: 2 },
  { id: 'product', cat: 'Product', name: 'Product Shoot', price: 30000, info: '3 hours, 40 edited photos', pic: 3 },
];
export const ADDONS = { express: ['Express delivery (2 days)', 5000], extra: ['10 extra photos', 3000], album: ['Printed album', 8000] };
export const TIMES = ['10:00', '13:00', '16:00'];
export const rs = n => 'Rs ' + n.toLocaleString('en-US');
export const total = (p, x = []) => x.reduce((s, k) => s + ADDONS[k][1], p.price);
export const days = () => Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
export const taken = (list, date, time) => (+date.slice(8) % 4 === 0 && time === '13:00') || list.some(b => b.date === date && b.time === time);
