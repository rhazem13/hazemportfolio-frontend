/** Every fact on the page. Keep claims in line with the CV and the public repositories. */
export const EMAIL = 'h.ragab.dev@gmail.com';
export const CV = 'assets/Hazem_Ragab_Resume.pdf';
export const LINKS = [
  { name: 'GitHub', url: 'https://github.com/rhazem13' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/hazem-ragab-mohammed/' },
  { name: 'LeetCode', url: 'https://leetcode.com/u/rhazem13/' },
];

export interface ConceptSite {
  id: string;
  name: string;
  kind: string;
  hook: string;
  about: string;
  /** Public address. Leave empty until the site is online: the page shows no link while it is empty. */
  url: string;
  /** Public source code, if there is any. */
  code?: string;
  clipLabel: string;
}

export const SITES: ConceptSite[] = [
  {
    id: 'marsa',
    name: 'Marsa Shams',
    kind: 'A guesthouse on the Nile, Aswan',
    hook: 'A whole day passes while you watch.',
    about: 'The sun crosses the river by itself, or guests drag it, and the place moves from dawn to sunset to night. A boat then sails through five illustrated stops, down to a room request that fills itself in like a paper ticket. It works in Arabic and English.',
    url: 'https://marsa-shams.pages.dev/',
    clipLabel: 'Silent recording of Marsa Shams: dawn turns to night, rooms open, a boat sails down the river and a booking ticket fills in.',
  },
  {
    id: 'sukkarova',
    name: 'Sukkarova',
    kind: 'A sweet shop',
    hook: 'Push the pile, then fill a box.',
    about: 'The counter is a heap of 3D sweets you can plough through or toss in the air. Pick your favourites, fill a box of 4, 9 or 16, choose a ribbon and scroll to see it wrapped. It works in Arabic and English.',
    url: 'https://sukkarova.pages.dev/',
    clipLabel: 'Silent recording of Sukkarova: a pile of sweets is pushed around, a macaron comes apart, and a box is filled and wrapped.',
  },
  {
    id: 'sadafa',
    name: 'Sadafa',
    kind: 'A dive house on the Red Sea',
    hook: 'Scroll down and you are diving.',
    about: 'The first screen sits half above and half below simulated water, with dive gear to grab and throw. Scrolling sinks you along a coral reef to about 25 metres, then come the trips, courses, a packing list and booking. It works in Arabic and English.',
    url: 'https://sadafa.pages.dev/',
    clipLabel: 'Silent recording of Sadafa: dive gear drops into the sea, then the view sinks down a coral reef to the sand.',
  },
];

/** Business sites without a shop on the street. They follow SITES, whose order is the street's. */
export const LAUNCHES: ConceptSite[] = [{
  id: 'bahr',
  name: 'Bahr House',
  kind: 'A seaside house on the North Coast',
  hook: 'Walk through it before it is built.',
  about: 'Buyers walk from the living room to the pool, move the sun from morning to night, and change the floors, walls, fabrics and kitchen. Their choices land on the floor plan with a viewing request. The rooms are rendered like photographs, and the light mixes live in the browser. It works in Arabic and English, on a phone or a computer.',
  url: 'https://rhazem13.github.io/bahr-house/',
  code: 'https://github.com/rhazem13/bahr-house',
  clipLabel: 'Silent recording of Bahr House: the sun sets over a seaside living room and the lamps come on, then the view walks through the kitchen to a terrace and its pool at night.',
}, {
  id: 'suhail',
  name: 'Suhail',
  kind: 'The launch of a mechanical watch',
  hook: 'Scroll, and it comes apart.',
  about: 'The hands show your own time. Scroll and every part of the watch floats out, then goes back to its place. Visitors engrave a name on the back, choose the dial, case and strap, look closer with a magnifier, and see the order as it would arrive. It works in Arabic and English, on a phone or a computer.',
  url: 'https://rhazem13.github.io/suhail/',
  code: 'https://github.com/rhazem13/suhail',
  clipLabel: 'Silent recording of Suhail: a blue watch comes apart into its parts and closes again, a name is engraved on its back, then the dial turns green and the case gold.',
}, {
  id: 'mazboot',
  name: 'Mazboot',
  kind: 'A café and its menu',
  hook: 'Go in, and order from the counter.',
  about: 'The shop opens and closes with the hour. Visitors walk through the door, follow the neon to sweets, hot or cold, and look at any of 18 things up close before adding it. The bill comes out like a receipt, then a coffee cup is lifted and the grounds have drawn the order. The café is imagined, so no order is sent. It works in Arabic and English, on a phone or a computer.',
  url: 'https://rhazem13.github.io/mazboot/',
  code: 'https://github.com/rhazem13/mazboot',
  clipLabel: 'Silent recording of Mazboot: the view walks from the street into a café, a croissant is added to an order, a bill slides up, and a lifted cup shows a croissant drawn in coffee grounds.',
}, {
  id: 'sems',
  name: 'SEMS',
  kind: 'A conference for ambulance crews, Riyadh',
  hook: 'From sign-up to certificate.',
  about: 'Visitors browse three days of talks, book a workshop seat and get a badge with a code. At the door a phone camera reads the badge, and the organiser watches arrivals and moves sessions without clashes. When the event ends, each certificate counts the hours really attended. The conference and its people are invented, so feel free to try the organiser’s side. It works in Arabic and English, on a phone or a computer.',
  url: 'https://sems.vercel.app/',
  clipLabel: 'Silent recording of SEMS: Riyadh at sunset, three days of talks scroll by, a visitor registers and gets a badge, the door welcomes them and the organiser’s page counts the arrivals.',
}, {
  id: 'daffa',
  name: 'Daffa',
  kind: 'A system for delivery companies, with an app for drivers',
  hook: 'From the order file to the driver’s pay.',
  about: 'The office imports orders from Excel, catches repeats and mistakes, then runs attendance, payroll, cash, vehicles and expiring documents. Each driver sees their shift and payslip on the phone, and the owner sees what each driver really earns. Every company’s data stays apart. The companies are invented and the demo needs no account. It works in Arabic and English, on a phone or a computer.',
  url: 'https://rhazem13.github.io/daffa/',
  clipLabel: 'Silent recording of Daffa: a day’s numbers and drivers, an order file is checked, a payslip opens line by line, drivers appear on a map, and the driver app shows a shift, pay and requests.',
}, {
  id: 'naqaa',
  name: 'NAQAA',
  kind: 'A fertilizer shop, its dashboard and its app',
  hook: 'Pick a bag by where you plant.',
  about: 'Shoppers choose for a field, a garden or pots, order with cash or card, and follow the delivery. The owner sees sales, stock and messages, and picks each product’s colour with a live preview. A phone app shares the same account and orders. I first built it in 2022 and redesigned it in 2026. The orders and customers in the demo are invented, and nothing you do leaves your browser. The shop works in Arabic and English, on a phone or a computer.',
  url: 'https://naqaa-soil.pages.dev/',
  clipLabel: 'Silent recording of NAQAA: a plant with bare roots, a wall of colourful fertilizer bags, a bag goes into the cart, the dashboard changes a product’s colour, then the phone app scrolls.',
}, {
  id: 'younes',
  name: 'Dr. Younes Hazem',
  kind: 'A doctor’s website with a control panel',
  hook: 'Write an article, and it is on the site.',
  about: 'Patients read about the doctor, the services and short medical articles, then ask for an appointment. From the control panel the doctor writes articles, changes photos and texts, and reads the requests. You can try the panel without an account, and what you change stays in your browser. This is my own demo: the doctor is fictional and the photos are AI-generated. It is in Arabic, on a phone or a computer.',
  url: 'https://rhazem13.github.io/younes-hazem/',
  code: 'https://github.com/rhazem13/younes-hazem',
  clipLabel: 'Silent recording of Dr. Younes Hazem’s site: the home page scrolls, an article is written in the control panel and appears in the blog, a photo is changed, and a booking made on a phone reaches the doctor.',
}, {
  id: 'escanor',
  name: 'Escanor',
  kind: 'A menswear shop and its dashboard',
  hook: 'Add the whole look at once.',
  about: 'Shoppers search and filter 51 pieces, pick jacket and trouser sizes separately, check out as a guest or with an account, and follow the order. The owner sees sales and changes orders, products, photos, prices and stock. Two people can never buy the same last piece. I first built it at university and rebuilt it from scratch in 2026. The orders are invented and no payment is taken, so feel free to try the owner’s side. It works in Arabic and English, on a phone or a computer.',
  url: 'https://escanor.h-ragab-dev.workers.dev/',
  clipLabel: 'Silent recording of Escanor: a man in a dark pinstripe suit, a full outfit with its pieces listed beside it, a suit goes into the bag, coats scroll past, then the owner’s sales chart and the shop in Arabic.',
}];

/** Listed after the shopfronts. They have no shop on the street, so they stay out of SITES, whose order is the street's. */
export const OWN: ConceptSite[] = [{
  id: 'befriends',
  name: 'BeFriends',
  kind: 'A social network for neighbours',
  hook: 'Get to know the people next door.',
  about: 'Members post photos and polls, join groups, and go to plans nearby such as a morning run or a chess night. Friends message each other live, and every plan has its own chat. The people in the demo are invented and answer by themselves, and what you write stays in your browser. I first made it at university and rebuilt it from scratch in 2026. It works in Arabic and English, on a phone or a computer.',
  url: 'https://befriends-app.pages.dev/',
  clipLabel: 'Silent recording of BeFriends: neighbours look out of arched windows, the feed scrolls past a cake and old Cairo, plans and groups open, then a friend reads a message, types and answers.',
}, {
  id: 'sikka',
  name: 'Sikka',
  kind: 'A public transport map of Cairo',
  hook: 'Two stations in, one ticket price out.',
  about: 'Pick where you are and where you are going. Sikka finds the way across the metro, LRT, monorail and rapid bus, with the time, the changes and the fare. The map is drawn from OpenStreetMap data, works offline after the first visit, and speaks Arabic and English. It is my own project, not an official app.',
  url: 'https://rhazem13.github.io/sekka/',
  code: 'https://github.com/rhazem13/sekka',
  clipLabel: 'Silent recording of Sikka: two stations are typed in, the route draws itself across the map of Cairo, and a ticket shows the price and the time.',
}, {
  id: 'ra',
  name: 'Ray of Ra',
  kind: 'A puzzle game in an Egyptian tomb',
  hook: 'Turn the mirrors, bend the sun.',
  about: 'A shaft of sunlight falls into a tomb. You turn bronze mirrors to lead it to every sun disc, past the cobras, until the stone door opens. There are eight levels and an ending in the desert. The tomb, the light, the sounds and the music are all made in code, and it plays in Arabic and English, on a phone or a computer.',
  url: 'https://rhazem13.github.io/ray-of-ra/',
  code: 'https://github.com/rhazem13/ray-of-ra',
  clipLabel: 'Silent recording of Ray of Ra: mirrors turn, the beam reaches the sun discs, the stone door opens, and the sun rises over the pyramids.',
}, {
  id: 'road',
  name: 'Easy Road',
  kind: 'A driving game along the coast',
  hook: 'Put your music on and drive.',
  about: 'An endless road between the cliffs and the sea. You pick one of five cars, then change the hour and the weather while you drive: sunset, aurora, night rain, a storm or dawn. The cars are my own designs, and each engine sound comes from a simulation of that engine. The world is all made in code, and it plays in Arabic and English, on a phone or a computer.',
  url: 'https://rhazem13.github.io/easy-road/',
  code: 'https://github.com/rhazem13/easy-road',
  clipLabel: 'Silent recording of Easy Road: a red sports car follows the coast at sunset, the sky turns to night with an aurora, then rain falls and the tail lamps shine on the wet road.',
}, {
  id: 'cairo',
  name: 'Cairo Through Time',
  kind: 'A boat trip through the city’s history',
  hook: 'Fourteen centuries from one small boat.',
  about: 'You sail the Nile while Cairo changes on the bank, in twelve scenes from a tent in 641 to tonight. Tap a landmark for its story, or slide an old picture over the same place today. The scenes are painted in code, each era has its own tune, and the page lists its sources. It works in Arabic and English, on a phone or a computer.',
  url: 'https://rhazem13.github.io/cairo-through-time/',
  code: 'https://github.com/rhazem13/cairo-through-time',
  clipLabel: 'Silent recording of Cairo Through Time: a boat sails from a tent in 641 past the city walls of 1092, a mosque of 1360 and a palace of 1930 to the towers of today at night.',
}, {
  id: 'shafaq',
  name: 'Shafaq',
  kind: 'A night drive in the snow',
  hook: 'One road, no end, all snow.',
  about: 'You sit behind the wheel at night, with snow in the headlights and an aurora over the forest. The road never ends, so the goal is to get further than last time. The car, the forest and the sky are all made in code, and the engine is a real recording. It is in Arabic, for a computer with a keyboard or a gamepad.',
  url: 'https://rhazem13.github.io/shafaq/',
  code: 'https://github.com/rhazem13/shafaq',
  clipLabel: 'Silent recording of Shafaq: from the driver’s seat, headlights cut through falling snow, a cabin passes, then the view moves outside under a green aurora.',
}];

export const SERVICES = [
  { title: 'Real-time voice and chat', proof: 'At Intella I build and run the services behind live calls and messages, and design how they reconnect when something drops.' },
  { title: 'Backend systems and APIs', proof: 'At DP World I designed and built a multi-tenant finance, contracts and billing backend from scratch.' },
  { title: 'Payments', proof: 'I automated the checks on receipts that were paid but never settled at DP World, and added PayPal to a client’s donations app.' },
  { title: 'Internal platforms', proof: 'I took ownership of the platform that schedules truck, vessel and container movements at a DP World port.' },
  { title: 'Speed and reliability', proof: 'I traced a production slowdown at Intella and helped cut p99 event-loop lag from about 347 ms to 10 ms.' },
  { title: 'Websites and online shops', proof: 'Escanor, Daffa, Suhail and SEMS are four of them. You can open each one and try it, in Arabic or English.' },
];

export const PROJECTS = [
  {
    title: 'Charity Donations',
    type: 'Client project',
    text: 'The app tracks donations between donors and charities and gives admins a way to manage them. I built the Flask API and the React screens, and added role-based permissions, PayPal and image-based validation for uploaded documents. In December 2026 I redesigned every screen; the picture shows the new look with sample data.',
    technologies: ['Flask', 'PostgreSQL', 'PayPal', 'React'],
  },
  {
    title: 'Memory Mate',
    type: 'Academic project',
    text: 'The app needed nearby-friend search and quicker access to frequently requested data. I built the Flask APIs for geotagging and nearby friends, with PostGIS for the location queries and Redis for caching.',
    technologies: ['Flask', 'PostgreSQL', 'PostGIS', 'Redis', 'REST APIs'],
  },
];

export interface Job {
  role: string;
  company: string;
  /** One thing to remember about the job. */
  figure: { value: string; label: string };
  period: string;
  summary: string;
  achievements: string[];
  technologies: string[];
}

export const EXPERIENCE: Job[] = [
  {
    role: 'Backend Engineer',
    company: 'Intella',
    figure: { value: 'Live calls and chats', label: 'run on the services I build' },
    period: 'Apr 2026 to Present',
    summary: 'Build and operate Node.js and TypeScript services for real-time voice and messaging integrations across WebSockets, SIP, and external communication platforms.',
    achievements: [
      'Designed resilient WebSocket reconnection with grace periods, retry jitter, and consistent-hash routing to preserve call and chat sessions through transient disconnects.',
      'Solved a multi-instance session-coordination issue by moving shared metadata and state to Redis, allowing HTTP setup and subsequent WebSocket connections to work correctly across independently routed pods.',
      'Built automated end-to-end and load-testing tooling with Playwright and synthesized speech to simulate real calls and measure latency/audio degradation under concurrency; the tooling was adopted and extended by the testing team.',
      'Authored an ADR defining service identity, credential boundaries, and authentication flows across client, backend, relay, and AI-service boundaries.',
      'Diagnosed a production performance regression caused by code obfuscation and validated the fix with Prometheus/Grafana instrumentation, reducing p99 event-loop lag from ~347 ms to ~10 ms.',
    ],
    technologies: ['Node.js', 'TypeScript', 'WebSockets', 'SIP', 'Redis', 'Docker', 'Kubernetes', 'Prometheus', 'Grafana', 'Playwright'],
  },
  {
    role: 'Software Engineer',
    company: 'DP World',
    figure: { value: '18,000+', label: 'test files behind the custom NuGet package I built for upload validation' },
    period: 'Jun 2025 to Apr 2026',
    summary: 'Built backend systems and internal platforms across finance and port operations with .NET Core, Angular, SQL Server, and background Worker Services.',
    achievements: [
      'Designed and built a multi-tenant finance, contracts, and billing backend from scratch, owning the database schema, APIs, and tenant isolation with EF Core global query filters.',
      'Built a reusable NuGet file-validation package using MIME and magic-byte checks to detect spoofed uploads; validated it against 18,000+ test files and made it reusable across team projects.',
      'Took ownership of a core port-operations platform handling truck, vessel, and container scheduling and movements; added rail and finance functionality, maintained integrations, and fixed production issues.',
      'Automated reconciliation of paid-but-unsettled receipts with a .NET Worker Service, including payment-provider verification, retries, multi-receipt handling, and settlement synchronization across systems.',
      'Introduced Seq for centralized logging and email alerts across multiple applications, and modernized legacy .NET/Angular systems through rebuilds, upgrades, and refactoring.',
    ],
    technologies: ['.NET Core', 'C#', 'EF Core', 'Angular', 'SQL Server', 'Worker Services', 'NuGet', 'Seq'],
  },
  {
    role: 'Freelance Software Engineer',
    company: 'Client projects',
    figure: { value: 'Shops, social, delivery', label: 'the kinds of products I worked on' },
    period: 'Mar 2023 to May 2025',
    summary: 'Built APIs and product features for commerce, social and logistics clients, including payments and maps.',
    achievements: [
      'Owned projects from requirements through deployment.',
      'Built production backends with geospatial search, caching, payments, logistics and external API integrations.',
      'Delivered real-time, social and commerce features with SignalR, Agora, OTP sign-in, maps and OAuth.',
    ],
    technologies: ['Flask', '.NET Core', 'Laravel', 'React', 'Flutter', 'PostgreSQL', 'PostGIS', 'Redis', 'SignalR'],
  },
];

export const SKILLS = [
  { title: 'Backend', items: ['Node.js', 'TypeScript', '.NET Core', 'C#', 'Python', 'Flask', 'REST APIs', 'WebSockets'] },
  { title: 'Data & coordination', items: ['Redis', 'PostgreSQL', 'PostGIS', 'SQL Server'] },
  { title: 'Infrastructure & delivery', items: ['Docker', 'Kubernetes', 'Azure', 'CI/CD', 'GitHub Actions'] },
  { title: 'Observability', items: ['Prometheus', 'Grafana'] },
  { title: 'Engineering', items: ['Distributed systems', 'Concurrency', 'Authentication & authorization', 'Performance debugging', 'Unit testing'] },
  { title: 'Additional product experience', items: ['Angular', 'React', 'Flutter', 'Laravel'] },
];

export const EDUCATION = [
  { degree: 'B.Sc. in Computer Science', place: 'Suez University', year: '2023', details: 'Graduated first in class.', seal: '3.91/4.0' },
  { degree: 'Web Development Using .NET', place: 'ITI', year: '2021', details: 'Professional development program.', seal: '' },
];

/** Choices in the brief. Wider than SERVICES on purpose: those are proven above, these are what someone may ask for. */
export const NEEDS = [
  'Web app', 'Mobile app', 'Interactive website', 'Online shop', 'Backend and APIs', 'Real-time voice or chat', 'Payments',
  'Dashboard or admin panel', 'Booking or scheduling', 'AI features', 'Integrations and automation', 'Fix or speed up what I have', 'Something else',
];

/** A project as the page shows it: a card, and a window with the rest. */
export interface Project {
  id: string;
  name: string;
  kind: string;
  hook?: string;
  about: string;
  url?: string;
  code?: string;
  clipLabel?: string;
  /** Picture for projects without a recording. */
  picture?: string;
  alt?: string;
  technologies?: string[];
}

/** The four a client sees first, strongest first, each with the one thing to know about it. `from` is the second its recording starts at. */
export const FEATURED: { id: string; brief: string; from?: number }[] = [
  { id: 'escanor', brief: 'A full online shop: search, sizes, checkout and order tracking, with a dashboard for the owner.' },
  { id: 'daffa', brief: 'Runs a delivery company’s orders, attendance, payroll and cash, and gives each driver a phone app.', from: 13.6 },
  { id: 'suhail', brief: 'A watch you can take apart by scrolling, engrave with a name and order in your own colours.', from: 7 },
  { id: 'sems', brief: 'Sign-up, workshop seats, badge scanning at the door and certificates for a three-day conference.' },
];

const EVERY: Project[] = [...SITES, ...LAUNCHES, ...OWN];
const byId = (id: string): Project => EVERY.find((p) => p.id === id)!;

export const TOP = FEATURED.map((f) => ({ ...byId(f.id), brief: f.brief, clip: `assets/sites/${f.id}.mp4${f.from ? `#t=${f.from}` : ''}` }));

/** Everything else, strongest first: products and client work, then showpieces, then games. */
export const MORE: Project[] = [
  ...['naqaa', 'younes', 'befriends', 'bahr'].map(byId),
  {
    id: 'siraj', name: 'Siraj Al-Talib', kind: 'Client project: an app for teachers',
    about: 'A teacher keeps grades, attendance and behaviour for every class on the phone, with no internet needed. Students come in from an Excel file, reports go out as Excel or PDF, and parents get a WhatsApp message. There is a wheel that picks a student, an honour board and certificates to print. I built it in Flutter for a client; the students in the picture are examples.',
    picture: 'assets/sites/siraj.webp', alt: 'Three phone screens of the app in Arabic: subjects, class tasks and test marks.', technologies: ['Flutter', 'Dart', 'Offline storage', 'Excel', 'PDF'],
  },
  byId('mazboot'),
  { id: 'charity', name: PROJECTS[0].title, kind: 'Client project: a donations app', about: PROJECTS[0].text, picture: 'assets/sites/charity.webp', alt: 'Home page of the donations app in Arabic: amounts to pick above a shelf with a school bag, medicine, a sewing machine and food.', technologies: PROJECTS[0].technologies },
  ...['sukkarova', 'sikka', 'marsa', 'sadafa', 'cairo', 'ra', 'road', 'shafaq'].map(byId),
  { id: 'memory-mate', name: PROJECTS[1].title, kind: 'A university project', about: PROJECTS[1].text, technologies: PROJECTS[1].technologies },
];
