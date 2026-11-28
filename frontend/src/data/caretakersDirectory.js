function createPortraitDataUrl(initials, bgHex, accentHex) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" fill="none">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="240" y2="240" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${bgHex}" />
        <stop offset="100%" stop-color="${accentHex}" />
      </linearGradient>
    </defs>
    <rect width="240" height="240" rx="32" fill="url(#g)" />
    <circle cx="120" cy="88" r="38" fill="rgba(255,255,255,0.28)" />
    <path d="M52 214c0-37.6 30.4-68 68-68s68 30.4 68 68" fill="rgba(255,255,255,0.22)" />
    <text x="120" y="102" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="38" font-weight="700" fill="#ffffff">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const CARETAKERS_DIRECTORY = [
  {
    id: 'ct-sunita-sharma',
    name: 'Sunita Sharma',
    photo: createPortraitDataUrl('SS', '#0F766E', '#14B8A6'),
    location: 'Pune, Maharashtra',
    neighborhood: 'Kothrud & Karve Nagar',
    languages: ['Hindi', 'Marathi', 'English'],
    experienceYears: 8,
    rating: 4.9,
    reviewCount: 142,
    verified: true,
    verificationDetails: [
      'Aadhaar & PAN Verified',
      'Pune Police Clearance',
      'In-Person CareCircle Interview',
    ],
    availability: 'Morning & Evening',
    startingPrice: 2499,
    headline: 'Home-Cooked Meals, Daily Check-ins & Emotional Support',
    introduction:
      'I have spent over 8 years supporting outstation engineering and medical students in Pune. Moving to a new city can feel overwhelming — I make sure you eat warm, nutritious home-cooked food and always have someone reliable to call when you feel unwell or homesick.',
    qualifications: [
      'Certified Basic First-Aid & CPR (Red Cross India)',
      '8+ Years Home Care & Nutrition Support',
      'Fluent in Hindi, Marathi, and English',
    ],
    services: [
      'Fresh home-cooked tiffin & meal prep (Veg / Jain)',
      'Daily wellness check-in calls or visits',
      'Hospital & clinic accompaniment',
      'Grocery, pharmacy & PG settling-in errands',
    ],
    packages: [
      {
        id: 'pkg-basic',
        name: 'Check-In Essentials',
        price: 2499,
        period: '/month',
        features: [
          '3 weekly check-ins',
          '2 home-cooked meals/week',
          'Emergency phone support',
        ],
      },
      {
        id: 'pkg-companion',
        name: 'Companion Care',
        price: 3499,
        period: '/month',
        popular: true,
        features: [
          'Daily wellness check-ins',
          '4 home-cooked meals/week',
          'Medical escort included',
          'Parent weekly summary',
        ],
      },
      {
        id: 'pkg-full',
        name: 'Full Circle Support',
        price: 5499,
        period: '/month',
        features: [
          '7-day meal plan & tiffin',
          'Priority 24/7 hospital escort',
          'Laundry & errand coordination',
        ],
      },
    ],
    weeklyAvailability: [
      { day: 'Mon', slots: ['8:00 AM – 11:00 AM', '5:30 PM – 8:30 PM'] },
      { day: 'Tue', slots: ['8:00 AM – 11:00 AM', '5:30 PM – 8:30 PM'] },
      { day: 'Wed', slots: ['8:00 AM – 12:00 PM', '5:30 PM – 8:30 PM'] },
      { day: 'Thu', slots: ['8:00 AM – 11:00 AM', '5:30 PM – 8:30 PM'] },
      { day: 'Fri', slots: ['8:00 AM – 11:00 AM', '5:30 PM – 8:30 PM'] },
      { day: 'Sat', slots: ['9:00 AM – 2:00 PM'] },
      { day: 'Sun', slots: ['On-Call Emergencies'] },
    ],
    reviews: [
      {
        id: 'rev-1',
        author: 'Arjun Mehra',
        role: 'B.Tech Student, MIT Pune',
        date: 'Nov 2026',
        rating: 5,
        comment:
          'Sunita aunty brought homemade khichdi and stayed with me at the clinic when I had viral fever. My parents are so relieved.',
      },
      {
        id: 'rev-2',
        author: 'Sneha Kulkarni',
        role: 'Parent · Nagpur',
        date: 'Oct 2026',
        rating: 5,
        comment:
          'Warm, punctual, and deeply caring. Her weekly updates give our entire family peace of mind.',
      },
    ],
  },
  {
    id: 'ct-margaret-dsouza',
    name: "Margaret D'Souza",
    photo: createPortraitDataUrl('MD', '#1D4ED8', '#3B82F6'),
    location: 'Bangalore, Karnataka',
    neighborhood: 'Koramangala & Indiranagar',
    languages: ['English', 'Kannada', 'Konkani'],
    experienceYears: 11,
    rating: 4.8,
    reviewCount: 98,
    verified: true,
    verificationDetails: [
      'Aadhaar & Nursing Reg. Verified',
      'Bangalore Police Clearance',
      'First-Aid Certified',
    ],
    availability: 'Full-Time',
    startingPrice: 3200,
    headline: 'Former School Nurse · Medical Escort & Daily Wellness',
    introduction:
      'With 11 years as a school nurse and student counselor in Bangalore, I specialize in medical accompaniment, medication reminders, and emotional check-ins for students adjusting to hostel or apartment life.',
    qualifications: [
      'Diploma in General Nursing & Midwifery (GNM)',
      '11 Years Student Health & Counseling',
      'Emergency Triage & Vitals Monitoring',
    ],
    services: [
      'Hospital, dental & diagnostic clinic accompaniment',
      'Vitals monitoring & prescription management',
      'Post-illness recovery & soup/meal delivery',
      '24/7 urgent health guidance for parents',
    ],
    packages: [
      {
        id: 'pkg-basic',
        name: 'Wellness Watch',
        price: 3200,
        period: '/month',
        features: [
          '4 scheduled wellness visits/month',
          'Prescription & vitals tracking',
          'Clinic escort (1/month)',
        ],
      },
      {
        id: 'pkg-companion',
        name: 'Nurse Companion',
        price: 4499,
        period: '/month',
        popular: true,
        features: [
          'Daily check-ins & vitals',
          'Unlimited clinic escorts',
          'Recovery meal coordination',
          'Direct parent health updates',
        ],
      },
      {
        id: 'pkg-full',
        name: 'Complete Health Circle',
        price: 6499,
        period: '/month',
        features: [
          'Priority 24/7 on-call nurse',
          'Weekly home-cooked nutrition',
          'Insurance & lab coordination',
        ],
      },
    ],
    weeklyAvailability: [
      { day: 'Mon', slots: ['9:00 AM – 6:00 PM'] },
      { day: 'Tue', slots: ['9:00 AM – 6:00 PM'] },
      { day: 'Wed', slots: ['9:00 AM – 6:00 PM'] },
      { day: 'Thu', slots: ['9:00 AM – 6:00 PM'] },
      { day: 'Fri', slots: ['9:00 AM – 5:00 PM'] },
      { day: 'Sat', slots: ['10:00 AM – 2:00 PM'] },
      { day: 'Sun', slots: ['Emergency Escorts Only'] },
    ],
    reviews: [
      {
        id: 'rev-3',
        author: 'Priya Nambiar',
        role: 'MBA, Christ University',
        date: 'Nov 2026',
        rating: 5,
        comment:
          'Margaret ma’am handled everything calmly when I sprained my ankle before exams. Truly feels like family.',
      },
    ],
  },
  {
    id: 'ct-rajesh-iyer',
    name: 'Rajesh Iyer',
    photo: createPortraitDataUrl('RI', '#B45309', '#F59E0B'),
    location: 'Chennai, Tamil Nadu',
    neighborhood: 'Adyar & Guindy',
    languages: ['Tamil', 'English', 'Hindi'],
    experienceYears: 6,
    rating: 4.9,
    reviewCount: 117,
    verified: true,
    verificationDetails: [
      'Aadhaar & Passport Verified',
      'Chennai Police Clearance',
      'Retired Educator Background',
    ],
    availability: 'Weekends & Evenings',
    startingPrice: 1999,
    headline: 'Retired Professor · City Navigation, Errands & Mentorship',
    introduction:
      'As a retired college lecturer in Chennai, I help new students settle into the city — from bank/documentation errands and safe PG inspections to regular evening check-ins and career mentorship.',
    qualifications: [
      'M.Sc., Former Senior Lecturer (28 yrs)',
      'Certified Student Mentor & First-Aid Trained',
      '6 Years CareCircle Local Companion',
    ],
    services: [
      'Bank, Aadhaar, SIM & campus paperwork errands',
      'PG/apartment safety & landlord coordination',
      'Evening check-ins & academic stress support',
      'Hospital accompaniment & pharmacy runs',
    ],
    packages: [
      {
        id: 'pkg-basic',
        name: 'City Settler',
        price: 1999,
        period: '/month',
        features: [
          '2 weekly check-ins',
          'Errand & paperwork assistance',
          'Parent monthly call',
        ],
      },
      {
        id: 'pkg-companion',
        name: 'Mentor & Care',
        price: 2999,
        period: '/month',
        popular: true,
        features: [
          '4 weekly check-ins',
          'Medical & bank accompaniment',
          '24/7 emergency coordination',
        ],
      },
    ],
    weeklyAvailability: [
      { day: 'Mon', slots: ['5:00 PM – 9:00 PM'] },
      { day: 'Tue', slots: ['5:00 PM – 9:00 PM'] },
      { day: 'Wed', slots: ['5:00 PM – 9:00 PM'] },
      { day: 'Thu', slots: ['5:00 PM – 9:00 PM'] },
      { day: 'Fri', slots: ['4:00 PM – 9:00 PM'] },
      { day: 'Sat', slots: ['9:00 AM – 7:00 PM'] },
      { day: 'Sun', slots: ['10:00 AM – 4:00 PM'] },
    ],
    reviews: [
      {
        id: 'rev-4',
        author: 'Kavitha Sundaram',
        role: 'Parent · Madurai',
        date: 'Oct 2026',
        rating: 5,
        comment:
          'Rajesh sir helped my daughter set up her hostel and bank account in her first week. Invaluable support.',
      },
    ],
  },
  {
    id: 'ct-meera-joshi',
    name: 'Meera Joshi',
    photo: createPortraitDataUrl('MJ', '#047857', '#10B981'),
    location: 'Pune, Maharashtra',
    neighborhood: 'Deccan & Shivajinagar',
    languages: ['Marathi', 'Hindi', 'English'],
    experienceYears: 4,
    rating: 4.8,
    reviewCount: 74,
    verified: true,
    verificationDetails: [
      'Aadhaar Verified',
      'Police Clearance Complete',
      'CareCircle Trained',
    ],
    availability: 'Evening Visits',
    startingPrice: 2199,
    headline: 'Errands, Laundry Coordination & Warm Evening Check-ins',
    introduction:
      'I work closely with undergraduate students around Deccan and FC Road, helping with weekly groceries, laundry pickups, home-style snacks, and reliable check-ins during exam weeks.',
    qualifications: [
      'B.A. Psychology · Student Counseling Workshop',
      '4 Years Campus Companion Experience',
      'Basic First-Aid Certified',
    ],
    services: [
      'Weekly grocery & pharmacy delivery',
      'Laundry & PG room organization support',
      'Exam-week healthy snacks & check-ins',
      'Local clinic accompaniment',
    ],
    packages: [
      {
        id: 'pkg-basic',
        name: 'Evening Support',
        price: 2199,
        period: '/month',
        features: [
          '3 evening check-ins/week',
          'Weekly grocery run',
          'Exam-week priority support',
        ],
      },
      {
        id: 'pkg-companion',
        name: 'Student Care+',
        price: 3299,
        period: '/month',
        popular: true,
        features: [
          'Daily evening check-ins',
          '3 home-cooked meals/week',
          'Laundry & pharmacy errands',
        ],
      },
    ],
    weeklyAvailability: [
      { day: 'Mon', slots: ['4:30 PM – 8:30 PM'] },
      { day: 'Tue', slots: ['4:30 PM – 8:30 PM'] },
      { day: 'Wed', slots: ['4:30 PM – 8:30 PM'] },
      { day: 'Thu', slots: ['4:30 PM – 8:30 PM'] },
      { day: 'Fri', slots: ['4:30 PM – 8:30 PM'] },
      { day: 'Sat', slots: ['10:00 AM – 3:00 PM'] },
      { day: 'Sun', slots: ['Unavailable'] },
    ],
    reviews: [
      {
        id: 'rev-5',
        author: 'Rohan Deshmukh',
        role: 'B.Sc., Fergusson College',
        date: 'Nov 2026',
        rating: 4.8,
        comment:
          'Super dependable during midterms. Always brings fresh fruit and checks if I need anything from the pharmacy.',
      },
    ],
  },
  {
    id: 'ct-anita-verma',
    name: 'Anita Verma',
    photo: createPortraitDataUrl('AV', '#6D28D9', '#8B5CF6'),
    location: 'Delhi NCR',
    neighborhood: 'North Campus & Kamla Nagar',
    languages: ['Hindi', 'English', 'Punjabi'],
    experienceYears: 9,
    rating: 4.9,
    reviewCount: 164,
    verified: true,
    verificationDetails: [
      'Aadhaar & Voter ID Verified',
      'Delhi Police Clearance',
      'Top-Rated Companion 2026',
    ],
    availability: 'Full-Time',
    startingPrice: 2999,
    headline: 'North Indian Home Meals & Complete Student Care',
    introduction:
      'Living near Delhi University North Campus, I cook fresh North Indian meals for students missing ghar ka khana and act as a local guardian for emergencies, doctor visits, and festive days away from home.',
    qualifications: [
      'FSSAI Home Kitchen Hygiene Certified',
      '9 Years Student Guardian & Cook',
      'CPR & Emergency First-Aid Trained',
    ],
    services: [
      'Daily fresh North Indian lunch/dinner tiffins',
      'Hospital & clinic accompaniment',
      'Festive meal boxes & emotional check-ins',
      'Parent video check-ins',
    ],
    packages: [
      {
        id: 'pkg-basic',
        name: 'Tiffin & Care',
        price: 2999,
        period: '/month',
        features: [
          '4 home-cooked meals/week',
          'Weekly wellness check-in',
          'Emergency phone support',
        ],
      },
      {
        id: 'pkg-companion',
        name: 'Ghar Jaisa Care',
        price: 4299,
        period: '/month',
        popular: true,
        features: [
          'Daily home-cooked dinner',
          'Clinic & errand escort',
          '24/7 emergency access',
        ],
      },
    ],
    weeklyAvailability: [
      { day: 'Mon', slots: ['8:30 AM – 1:00 PM', '5:00 PM – 9:00 PM'] },
      { day: 'Tue', slots: ['8:30 AM – 1:00 PM', '5:00 PM – 9:00 PM'] },
      { day: 'Wed', slots: ['8:30 AM – 1:00 PM', '5:00 PM – 9:00 PM'] },
      { day: 'Thu', slots: ['8:30 AM – 1:00 PM', '5:00 PM – 9:00 PM'] },
      { day: 'Fri', slots: ['8:30 AM – 1:00 PM', '5:00 PM – 9:00 PM'] },
      { day: 'Sat', slots: ['9:00 AM – 4:00 PM'] },
      { day: 'Sun', slots: ['10:00 AM – 2:00 PM'] },
    ],
    reviews: [
      {
        id: 'rev-6',
        author: 'Tanvi Kapoor',
        role: 'B.A. Hons, Miranda House',
        date: 'Nov 2026',
        rating: 5,
        comment:
          'Anita aunty’s dal-roti literally saved my first semester. She even celebrated Diwali with us in our PG.',
      },
    ],
  },
  {
    id: 'ct-ramesh-kulkarni',
    name: 'Dr. Ramesh Kulkarni',
    photo: createPortraitDataUrl('RK', '#0369A1', '#0EA5E9'),
    location: 'Bangalore, Karnataka',
    neighborhood: 'Jayanagar & BTM Layout',
    languages: ['Kannada', 'English', 'Hindi'],
    experienceYears: 14,
    rating: 5.0,
    reviewCount: 89,
    verified: true,
    verificationDetails: [
      'Medical Council Reg. Verified',
      'Bangalore Police Clearance',
      'Senior CareCircle Advisor',
    ],
    availability: 'Morning & Evening',
    startingPrice: 3999,
    headline: 'Retired Physician · Chronic Care, Medical Escort & Guidance',
    introduction:
      'As a retired general physician, I support students managing asthma, diabetes, migraines, or post-surgical recovery while studying away from home, ensuring they never miss checkups or medications.',
    qualifications: [
      'MBBS (Retired General Physician)',
      '14+ Years Clinical & Student Wellness Support',
      'Certified Emergency Responder',
    ],
    services: [
      'Chronic condition & medication monitoring',
      'Specialist hospital accompaniment & second opinions',
      'Direct doctor-to-parent health briefings',
      '24/7 medical emergency triage',
    ],
    packages: [
      {
        id: 'pkg-basic',
        name: 'Medical Safety Net',
        price: 3999,
        period: '/month',
        features: [
          'Bi-weekly health check-ins',
          '24/7 phone medical triage',
          'Clinic accompaniment',
        ],
      },
      {
        id: 'pkg-companion',
        name: 'Complete Medical Care',
        price: 5999,
        period: '/month',
        popular: true,
        features: [
          'Weekly home visits & vitals',
          'Unlimited hospital escorts',
          'Monthly parent physician call',
        ],
      },
    ],
    weeklyAvailability: [
      { day: 'Mon', slots: ['9:00 AM – 12:30 PM', '4:00 PM – 7:00 PM'] },
      { day: 'Tue', slots: ['9:00 AM – 12:30 PM', '4:00 PM – 7:00 PM'] },
      { day: 'Wed', slots: ['9:00 AM – 12:30 PM'] },
      { day: 'Thu', slots: ['9:00 AM – 12:30 PM', '4:00 PM – 7:00 PM'] },
      { day: 'Fri', slots: ['9:00 AM – 12:30 PM', '4:00 PM – 7:00 PM'] },
      { day: 'Sat', slots: ['10:00 AM – 1:00 PM'] },
      { day: 'Sun', slots: ['On-Call Emergencies'] },
    ],
    reviews: [
      {
        id: 'rev-7',
        author: 'Siddharth Rao',
        role: 'M.Tech, IIIT Bangalore',
        date: 'Oct 2026',
        rating: 5,
        comment:
          'Having Dr. Kulkarni check in on my asthma management gave my parents immense relief.',
      },
    ],
  },
];
