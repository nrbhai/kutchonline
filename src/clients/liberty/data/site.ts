// All Liberty Computers content lives here — edit this file to update the page.
// Source: the business's own listing in data.csv (name, phone, address, services).

export const site = {
  name: 'Liberty Computers',
  tagline: 'Computer, Laptop & CCTV Sales and Service in Bhuj',
  url: 'https://bhuj.kutchonline.com/liberty-computers.html',
  description:
    'Liberty Computers, Ghanshyam Nagar, Bhuj — computer, laptop, printer, CCTV and UPS sales & service, antivirus and data recovery. Call 98252 30865.',
  phone: '+91 98252 30865',
  phoneHref: 'tel:+919825230865',
  whatsapp: 'https://wa.me/919825230865?text=Hi%20Liberty%20Computers%2C%20I%20need%20help%20with%20',
  address: {
    street: '4 Rajput Chatralaya, Ghanshyam Nagar',
    landmark: 'Opp. PPC Club',
    city: 'Bhuj',
    region: 'Kutch, Gujarat',
    country: 'IN',
  },
  mapLink: 'https://maps.google.com/?q=Liberty+Computers+Rajput+Chatralaya+Ghanshyam+Nagar+Bhuj',
};

// The rooms you walk through, in order (used by the HUD navigation)
export const rooms = [
  { id: 'reception', label: 'Reception' },
  { id: 'showroom', label: 'Computers & Laptops' },
  { id: 'printers', label: 'Printers & UPS' },
  { id: 'security', label: 'CCTV Room' },
  { id: 'repair', label: 'Repair Lab' },
  { id: 'data', label: 'Data & Antivirus' },
  { id: 'contact', label: 'Front Door' },
];

export const services = [
  { key: 'pc', title: 'Computer Sales & Service', text: 'New desktops built to your budget, upgrades, and repair for every hardware and software issue.' },
  { key: 'laptop', title: 'Laptop Sales & Service', text: 'Laptops for students, offices and gaming — plus screen, keyboard, battery and board repair.' },
  { key: 'printer', title: 'Printer Sales & Service', text: 'Home and office printers, installation, cartridges, refills and repair.' },
  { key: 'cctv', title: 'CCTV Sales & Installation', text: 'Cameras, DVR / NVR and storage for homes and shops — installed, configured and on your phone.' },
  { key: 'ups', title: 'UPS & Power Backup', text: 'UPS units and batteries so a power cut never costs you your work.' },
  { key: 'antivirus', title: 'Antivirus & Software', text: 'Genuine antivirus licences, virus removal, Windows installation and software setup.' },
  { key: 'data', title: 'Data Recovery', text: 'Lost files, crashed hard drives, formatted pen drives — we try every safe way to get your data back.' },
];

export const brands = ['HP', 'Dell', 'Lenovo', 'Acer', 'Asus', 'Canon', 'Epson', 'Brother', 'Hikvision', 'CP Plus'];

export const values = [
  { title: 'One-stop shop' },
  { title: 'Honest advice' },
  { title: 'After-sale help' },
];
