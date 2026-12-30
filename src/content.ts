// Every word on the site is in this file.
//
// Anything marked `todo` is a gap only Krish can fill. The gaps are hidden. Set
// SHOW_TODOS to true to see them on the page with a dashed outline, and back to
// false before you put the site online.
export const SHOW_TODOS: boolean = false;

export type Todo = { todo: string };
export const isTodo = (value: unknown): value is Todo => typeof value === 'object' && value !== null && 'todo' in value;
/** Drops the gaps when they are switched off. */
export const visible = <T,>(items: readonly T[]) => items.filter(item => SHOW_TODOS || !isTodo(item));

export const person = {
  name: 'Krish',
  hello: "Hey, I'm Krish.",
  headline: 'Building Digital Experiences That Inspire.',
  intro: 'I like building things people actually use. My app Kal Se Aa Jao helps daily-wage workers find work, in 22 Indian languages. I\'m in the final year of my B.Tech in electronics.',
  summary: 'Final-year electronics student who builds web apps. Made and launched Kal Se Aa Jao, a hiring app for daily-wage workers that runs in 22 Indian languages, and PostVoice, which writes LinkedIn posts in the user\'s own style. Quality experience at Ahresty India, Maruti Suzuki and Caparo Maruti.', // printed on the resume
  roles: ['Electronics & Communication Engineering Student', 'Aspiring Full Stack Developer', 'Technology Enthusiast'],
  email: 'krishyadav48149@gmail.com',
  github: 'https://github.com/krishyadav2006-0',
  linkedin: 'https://linkedin.com/in/krish-yadav-370ba730b',
  instagram: { todo: 'Add your Instagram link' } as string | Todo,
  location: 'Rewari, Haryana, India',
  availability: 'Open to new opportunities',
  resume: './Krish-Resume.pdf',
  site: 'https://krishyadav2006-0.github.io/', // printed on the resume
  portrait: { todo: 'Add your portrait photo' } as string | Todo,
};

export const about = {
  title: 'I like knowing how things work, down to the wire.',
  paragraphs: [
    'I am an Electronics and Communication Engineering student at Rao Birender Singh State Institute of Engineering and Technology, in Rewari.',
    'Electronics taught me to think in signals: what goes in, what comes out, and what happens between. I bring the same habit to software. In between, I worked on quality in car part factories, where a small miss is a real problem.',
    'What I enjoy most is the creative part of problem-solving: taking something confusing and making it simple enough for anyone to use.',
  ],
  highlights: ['Electronics', 'Full stack web', 'Arduino', 'Quality inspection', 'Creative problem-solving'],
  journey: [
    { when: '2023', what: 'Started B.Tech', detail: 'Electronics and Communication Engineering' },
    { when: 'Summer 2025', what: 'First time on a factory floor', detail: 'Training at Caparo Maruti Limited' },
    { when: 'Winter 2025', what: 'Studied artificial intelligence', detail: 'Samsung Innovation Campus' },
    { when: '2026', what: 'Quality work at Ahresty and Maruti Suzuki', detail: 'Inspecting parts and analysing defects' },
    { when: '2026', what: 'Put web apps online', detail: 'Kal Se Aa Jao and PostVoice' },
    { when: 'November 2026', what: 'Selected for full stack training', detail: 'ExcelR, through a campus drive' },
  ],
};

export type Icon = 'code' | 'palette' | 'braces' | 'atom' | 'wind' | 'server' | 'route' | 'plug' | 'terminal' | 'binary' | 'snake' | 'chip' | 'memory' | 'radar' | 'circuit' | 'wifi' | 'branch' | 'github' | 'editor' | 'pen' | 'wave' | 'table' | 'brain' | 'speech';
// Delete a line to remove a skill, or copy one to add a skill.
export const skills: { group: string; line: string; items: { name: string; icon: Icon; use: string }[] }[] = [
  { group: 'Frontend', line: 'What people see and touch.', items: [
    { name: 'HTML5', icon: 'code', use: 'Structure that every device can read' },
    { name: 'CSS3', icon: 'palette', use: 'Layout, motion and theming' },
    { name: 'JavaScript', icon: 'braces', use: 'PostVoice is written in it' },
    { name: 'React', icon: 'atom', use: 'This website runs on it' },
    { name: 'Tailwind CSS', icon: 'wind', use: 'Styles this website' },
  ] },
  { group: 'Backend', line: 'What happens after the click.', items: [
    { name: 'Node.js', icon: 'server', use: 'JavaScript on the server' },
    { name: 'Express.js', icon: 'route', use: 'Routes and middleware' },
    { name: 'REST APIs', icon: 'plug', use: 'Connecting apps to services' },
  ] },
  { group: 'Programming', line: 'The languages underneath.', items: [
    { name: 'C', icon: 'terminal', use: 'Close to the hardware' },
    { name: 'C++', icon: 'binary', use: 'Fast, compiled programs' },
    { name: 'Python', icon: 'snake', use: 'Scripts and signal processing' },
    { name: 'JavaScript', icon: 'braces', use: 'Web apps, front and back' },
  ] },
  { group: 'Electronics', line: 'Where it started.', items: [
    { name: 'Arduino', icon: 'chip', use: 'Dustbin, LiFi and more' },
    { name: 'Embedded C', icon: 'memory', use: 'Code that runs on the board' },
    { name: 'Embedded Systems', icon: 'chip', use: 'Hardware and code as one' },
    { name: 'Sensors', icon: 'radar', use: 'Ultrasonic, light and rain' },
    { name: 'Circuit Design', icon: 'circuit', use: 'From breadboard to build' },
    { name: 'IoT', icon: 'wifi', use: 'Devices that sense and react' },
    { name: 'Signal processing', icon: 'wave', use: 'Filter design in MATLAB' },
  ] },
  { group: 'Tools', line: 'What is always open.', items: [
    { name: 'Git', icon: 'branch', use: 'Every change on record' },
    { name: 'GitHub', icon: 'github', use: 'Where my code lives' },
    { name: 'VS Code', icon: 'editor', use: 'Writing and debugging' },
    { name: 'Figma', icon: 'pen', use: 'Screens before code' },
    { name: 'MATLAB', icon: 'wave', use: 'Signals and plots' },
  ] },
  { group: 'Data', line: 'Making sense of numbers.', items: [
    { name: 'NumPy', icon: 'table', use: 'Arrays and maths' },
    { name: 'Pandas', icon: 'table', use: 'Tables and cleaning' },
    { name: 'Machine learning basics', icon: 'brain', use: 'Studied at Samsung Innovation Campus' },
  ] },
  { group: 'Languages', line: 'The human kind.', items: [
    { name: 'Hindi', icon: 'speech', use: 'Native' },
    { name: 'English', icon: 'speech', use: 'Proficient' },
    { name: 'Japanese', icon: 'speech', use: 'Beginner' },
  ] },
];

export type Category = 'Web Development' | 'Electronics' | 'IoT';
export const categories: ('All' | Category)[] = ['All', 'Web Development', 'Electronics', 'IoT'];
export type Art = 'dustbin' | 'lifi' | 'rain' | 'server' | 'defects' | 'finger' | 'windows' | 'link';
export type Project = {
  id: string; name: string; categories: Category[]; line: string; story: string;
  resume: string; // the one or two sentences printed on the resume
  image?: { src: string; alt: string }; art?: Art; phones?: { src: string; alt: string }[];
  tech: string[]; features: (string | Todo)[]; code: string | Todo | null; demo: string | Todo | null;
  demoLabel?: string; // what the demo button says, when it is not a live demo
  wiring?: { width: number; height: number; alt: string }; // the picture is projects/<id>/wiring.svg
};
const folder = (id: string) => `https://github.com/krishyadav2006-0/krishyadav2006-0.github.io/tree/main/projects/${id}`;
const page = (id: string) => `${person.site}projects/${id}/`;
// `code` and `demo`: a link, a todo, or null when there is none to show.
export const projects: Project[] = [
  {
    id: 'kal-se-aa-jao', name: 'Kal Se Aa Jao', categories: ['Web Development'],
    line: "A hiring app for daily-wage work, made for people who don't read much.",
    resume: 'Hiring app that connects daily-wage workers with companies and homes, with no contractor in between. Work is chosen by picture and each step can be read aloud, in 22 Indian languages and English. Forms are saved on the phone if the network drops, and phone numbers stay hidden until a company is approved.',
    story: 'Kal Se Aa Jao ("come from tomorrow") helps daily-wage workers find work without a contractor in between. Workers list themselves for free, without a login. Companies and homes search for them and call directly.',
    image: { src: './img/kal-se-aa-jao.webp', alt: 'Kal Se Aa Jao home screen in Hindi, with two large picture buttons' },
    phones: [{ src: './img/kal-phone.webp', alt: 'Phone screen with two picture buttons: I want work, and I want work done' }, { src: './img/kal-form.webp', alt: 'First step of the worker form, with buttons to hear or speak the answers' }],
    tech: ['TypeScript', 'Hono', 'Cloudflare Workers', 'D1'],
    features: ['Work is chosen by picture, and each step can be read aloud', 'Runs in 22 Indian languages and English', 'Saves the form on the phone if the network drops', 'Hides phone numbers until a company is approved'],
    code: null, demo: 'https://kal-se-aa-jao.social-poster-mksdk.workers.dev',
  },
  {
    id: 'postvoice', name: 'PostVoice', categories: ['Web Development'],
    line: 'A LinkedIn post generator that writes in your own style.',
    resume: 'Writes LinkedIn posts from a rough idea, matching the length, rhythm and tone of a post you paste in. Has accounts, one free post to try it and paid plans through Razorpay.',
    story: 'Type a rough idea, pick a tone, and PostVoice writes the post. Paste in one of your old posts and it follows the same length, rhythm and tone. It never posts for you: you copy the text and publish it yourself.',
    image: { src: './img/postvoice.webp', alt: 'PostVoice home page with the title Write LinkedIn posts that sound like you' },
    phones: [{ src: './img/postvoice-phone.webp', alt: 'PostVoice on a phone, comparing a generic post with one it wrote' }],
    tech: ['JavaScript', 'Gemini API', 'Supabase', 'Razorpay', 'Vercel'],
    features: ['Matches the style of a post you paste in', 'Accounts, with one free post to try it', 'Paid plans through Razorpay'],
    code: 'https://github.com/krishyadav2006-0/LinkedIn-post-generator', demo: 'https://linkedin-post-generator.vercel.app',
  },
  {
    id: 'smart-dustbin', name: 'Automatic Smart Dustbin', categories: ['Electronics', 'IoT'],
    line: 'A bin that opens when you come close, so nobody touches the lid.',
    resume: 'Lid opens on its own when a sensor sees someone nearby.',
    story: 'An Arduino project built around an ultrasonic sensor. The sensor measures how far away the nearest thing is. When someone comes close enough, the Arduino opens the lid on its own.',
    art: 'dustbin', tech: ['Arduino', 'Ultrasonic sensor', 'Servo motor'],
    features: ['Opens without being touched', 'Measures distance with sound', 'Closes three seconds after you leave', 'Ignores a single false echo'],
    code: folder('smart-dustbin'), demo: page('smart-dustbin'), demoLabel: 'Simulation',
    wiring: { width: 760, height: 422, alt: 'HC-SR04: VCC to 5V, TRIG to pin 9, ECHO to pin 10, GND to GND. Servo: red to 5V, orange to pin 6, brown to GND.' },
  },
  {
    id: 'lifi', name: 'LiFi Data Transfer', categories: ['Electronics'],
    line: 'Sending data through light instead of radio.',
    resume: 'Sends data to a receiver as flashes of light.',
    story: 'An Arduino-based system that sends data as light. A light source switches on and off to spell out the bits, and a receiver on the other side turns the flashes back into data. Try the idea yourself in the Creative side section below.',
    art: 'lifi', tech: ['Arduino', 'Light transmitter', 'Light receiver'],
    features: ['Carries data on visible light', 'Needs a clear line of sight, so the signal stays in the room', 'Sends 50 bits a second', 'A checksum catches damaged messages'],
    code: folder('lifi'), demo: page('lifi'), demoLabel: 'Simulation',
    wiring: { width: 760, height: 402, alt: 'Sender: LED long leg through 220 ohm to pin 8, short leg to GND. Receiver: phototransistor collector to 5V, emitter to A0 and through 10 kilohm to GND.' },
  },
  {
    id: 'rain-detection', name: 'Rain Detection System', categories: ['Electronics', 'IoT'],
    line: 'A circuit that senses when it starts to rain.',
    resume: 'Sensor circuit that detects rain when drops land on its plate.',
    story: 'A sensor circuit that detects rain. When drops land on the sensor plate its reading changes, and the Arduino sounds a buzzer and turns on a light.',
    art: 'rain', tech: ['Arduino', 'Rain sensor', 'Circuit design'],
    features: ['Detects rain on its own', 'Beeps three times and turns on a light', 'Powers the plate only while reading, so it corrodes slowly'],
    code: folder('rain-detection'), demo: page('rain-detection'), demoLabel: 'Simulation',
    wiring: { width: 760, height: 484, alt: 'Rain module: VCC to pin 7, AO to A0, GND to GND. LED: long leg through 220 ohm to pin 8, short leg to GND. Buzzer: plus to pin 9, minus to GND.' },
  },
  {
    id: 'posting-server', name: 'Social Posting Server', categories: ['Web Development'],
    line: 'One small server that posts to my channels for me.',
    resume: 'Small server that posts to my YouTube and LinkedIn accounts for me.',
    story: 'A small server on Cloudflare, connected to my own YouTube and LinkedIn accounts, that posts to them for me.',
    art: 'server', tech: ['Cloudflare Workers', 'APIs'],
    features: ['Connected to YouTube and LinkedIn', 'Runs without a computer of mine switched on'],
    code: folder('posting-server'), demo: page('posting-server'), demoLabel: 'Simulation',
  },
  {
    id: 'attendance', name: 'Biometric Attendance', categories: ['Electronics', 'IoT'],
    line: 'Attendance by fingerprint.',
    resume: 'Marks attendance with a fingerprint instead of a register.',
    story: 'A fingerprint attendance system built on an Arduino. The sensor recognises the finger, a clock module gives the time, and the entry is kept in the board\'s own memory.',
    art: 'finger', tech: ['Arduino', 'Embedded C', 'Fingerprint sensor'], features: ['Marks attendance with a fingerprint instead of a register', 'Marks each person once a day, with date and time', 'Keeps the register through a power cut', 'Gives the register as CSV'],
    code: folder('attendance'), demo: page('attendance'), demoLabel: 'Simulation',
    wiring: { width: 760, height: 846, alt: 'R307: VCC to 5V, TX to pin 2, RX to pin 3 through a 1 and 2 kilohm divider, GND to GND. DS3231: VCC to 5V, SDA to A4, SCL to A5, GND to GND. Green LED on pin 5, red LED on pin 6, both through 220 ohm. Buzzer on pin 8.' },
  },
  {
    id: 'fir-windows', name: 'FIR Window Analysis', categories: ['Electronics'],
    line: 'Four filter windows, compared.',
    resume: 'Compares Hamming, Hanning, Blackman and Kaiser windows for filter design.',
    story: 'A signal processing project comparing the Hamming, Hanning, Blackman and Kaiser windows for filter design.',
    art: 'windows', tech: ['MATLAB', 'Python'],
    features: ['How much each window leaks', 'How finely it separates frequencies', 'How far it pushes the side lobes down'],
    code: folder('fir-windows'), demo: page('fir-windows'),
  },
  {
    id: 'defect-tracker', name: 'Factory Defect Tracker', categories: ['Web Development'],
    line: 'Logs defects and shows the statistics.',
    resume: 'Records defects found on factory parts and shows the statistics.',
    story: 'An app for recording defects found on factory parts and viewing the statistics, built around a REST API.',
    art: 'defects', tech: ['Node.js', 'REST API', 'SQLite'], features: ['Records each defect', 'Shows which few causes make most of the trouble', 'Filters by type, part and severity'],
    code: folder('defect-tracker'), demo: page('defect-tracker'),
  },
  {
    id: 'url-shortener', name: 'URL Shortener and Mini Search', categories: ['Web Development'],
    line: 'Short links and keyword search.',
    resume: 'Redirects short links to the full address and finds pages by keyword.',
    story: 'Two small tools: one redirects short links to the full address, the other finds pages by keyword.',
    art: 'link', tech: ['Python', 'SQLite'], features: ['Redirects short links and counts the visits', 'Finds pages by keyword, best match first', 'Searches Hindi as well as English'],
    code: folder('url-shortener'), demo: page('url-shortener'),
  },
];

export type Entry = { title: string; place: string; when: string; text: string } | Todo;
export const timeline: { name: string; icon: 'school' | 'factory' | 'spark' | 'tool'; entries: Entry[] }[] = [
  { name: 'Education', icon: 'school', entries: [
    { title: 'B.Tech, Electronics and Communication Engineering', place: 'Rao Birender Singh State Institute of Engineering and Technology, Rewari', when: '2023 to 2027 (expected)', text: 'Currently in the final year.' },
    { title: 'Class 12, Physics, Chemistry and Maths', place: 'Government Senior Secondary School, Khori, Rewari', when: '78.4%', text: '' },
    { title: 'Class 10', place: 'Shri Kanhaiya Lal Senior Secondary School, Aulant, Rewari', when: '100%', text: '' },
  ] },
  { name: 'Experience', icon: 'factory', entries: [
    { title: 'Quality Apprentice', place: 'Ahresty India', when: '2026', text: 'I inspected parts and analysed defects.' },
    { title: 'QA Intern', place: 'Maruti Suzuki', when: '2026', text: 'I worked on the Mizenboshi QA Assistant.' },
    { title: 'Quality Control Internship', place: 'Caparo Maruti Limited, Bawal', when: '5 June to 4 July 2025', text: 'One month of training on the factory floor. I inspected more than 500 car parts, helped find defects and prepared quality reports for the senior engineers.' },
  ] },
  { name: 'Training', icon: 'spark', entries: [
    { title: 'Full Stack Developer Training', place: 'ExcelR', when: 'Selected in November 2026', text: 'Chosen through a campus drive for a five-month programme covering front end and back end.' },
    { title: 'Artificial Intelligence', place: 'Samsung Innovation Campus', when: '13 November 2025 to 28 February 2026', text: 'Completed, with hands-on workshops and team exercises.' },
  ] },
  { name: 'Workshops', icon: 'tool', entries: [{ todo: 'Add a workshop: its name, who ran it and the date' }] },
];

export type Award = { kind: string; title: string; from: string; image?: { src: string; alt: string; width: number; height: number }; check?: string } | (Todo & { kind: string });
export const awards: Award[] = [
  { kind: 'Technical certification', title: 'Artificial Intelligence course', from: 'Samsung Innovation Campus, 2026', image: { src: './img/samsung-certificate.webp', alt: 'Samsung Innovation Campus Certificate of Completion for Krish, Artificial Intelligence course', width: 1028, height: 712 }, check: 'http://printing.aaskill.com/tssc/verify.aspx?id=34B93DD4-03F' },
  { kind: 'Programme certificate', title: 'Campus Ambassador', from: 'E-Cell, IIT Bombay', image: { src: './img/ecell-certificate.webp', alt: 'Campus Ambassador Program certificate for Krish from the Entrepreneurship Cell, IIT Bombay', width: 1080, height: 834 } },
  { kind: 'Academic achievement', title: '100% in Class 10', from: 'Shri Kanhaiya Lal Senior Secondary School' },
  { kind: 'Professional milestone', title: 'Kal Se Aa Jao went live', from: 'In 22 Indian languages and English' },
  { kind: 'Internship certificate', todo: 'Add a clean scan of the Caparo Maruti letter' },
  { kind: 'Hackathons and competitions', todo: 'Add a hackathon or competition you took part in' },
];

export const creative = {
  title: 'Between a circuit and a screen, there is a lot of room to play.',
  text: 'I like interfaces that explain themselves. In Kal Se Aa Jao, people choose their trade from a picture and can hear every question, because a form should not ask anyone to read well before they can find work.',
  notes: [
    { title: 'Pictures before words', text: 'Two buttons, two pictures. The first screen works even if you cannot read it.' },
    { title: 'Write like yourself', text: 'PostVoice copies the rhythm of your own writing instead of adding a new one.' },
  ],
  toy: { title: 'Say it with light', text: 'LiFi sends letters as flashes. Type a short word and watch its bits cross the gap.' },
};
