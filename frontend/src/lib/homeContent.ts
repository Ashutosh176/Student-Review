// Static content for the home page: browse-by-type links, popular colleges
// and FAQs about StudentReview. Shown to visitors (HomePage.tsx) and to
// crawlers (frontend/middleware.ts inlines an identical copy of the block
// below, since it cannot import local modules; homeContent.test.ts checks
// they match).

// ---- homeContent (shared with middleware.ts) ----

const HOME_COLLEGE_TYPES: { type: string; label: string; blurb: string; icon: string }[] = [
  { type: 'IIT', label: 'IITs', blurb: 'Indian Institutes of Technology', icon: '⚙️' },
  { type: 'NIT', label: 'NITs', blurb: 'National Institutes of Technology', icon: '🏛️' },
  { type: 'IIIT', label: 'IIITs', blurb: 'Institutes of Information Technology', icon: '💻' },
  { type: 'ENGINEERING_COLLEGE', label: 'Engineering colleges', blurb: 'Private, state and autonomous', icon: '🛠️' },
  { type: 'MANAGEMENT_INSTITUTE', label: 'MBA colleges', blurb: 'IIMs and business schools', icon: '📊' },
  { type: 'MEDICAL_COLLEGE', label: 'Medical colleges', blurb: 'AIIMS and MBBS colleges', icon: '🩺' },
  { type: 'LAW_SCHOOL', label: 'Law colleges', blurb: 'National Law Universities and more', icon: '⚖️' },
  { type: 'STATE_UNIVERSITY', label: 'State universities', blurb: 'Public universities across India', icon: '🎓' },
  { type: 'PRIVATE_UNIVERSITY', label: 'Private universities', blurb: 'Private and deemed universities', icon: '🏫' },
  { type: 'ARTS_SCIENCE_COLLEGE', label: 'Arts, science and commerce', blurb: 'DU colleges and more', icon: '📚' },
];

const HOME_POPULAR_COLLEGES: { slug: string; name: string }[] = [
  { slug: 'indian-institute-of-technology-bombay', name: 'IIT Bombay' },
  { slug: 'indian-institute-of-technology-delhi', name: 'IIT Delhi' },
  { slug: 'indian-institute-of-technology-madras', name: 'IIT Madras' },
  { slug: 'national-institute-of-technology-tiruchirappalli', name: 'NIT Trichy' },
  { slug: 'international-institute-of-information-technology-hyderabad', name: 'IIIT Hyderabad' },
  { slug: 'birla-institute-of-technology-and-science-pilani', name: 'BITS Pilani' },
  { slug: 'delhi-technological-university', name: 'DTU' },
  { slug: 'vellore-institute-of-technology', name: 'VIT Vellore' },
  { slug: 'indian-institute-of-management-ahmedabad', name: 'IIM Ahmedabad' },
  { slug: 'all-india-institute-of-medical-sciences-delhi', name: 'AIIMS Delhi' },
  { slug: 'national-law-school-of-india-university', name: 'NLSIU Bengaluru' },
  { slug: 'university-of-delhi', name: 'University of Delhi' },
  { slug: 'miranda-house', name: 'Miranda House' },
  { slug: 'shri-ram-college-of-commerce', name: 'SRCC' },
  { slug: 'jadavpur-university', name: 'Jadavpur University' },
  { slug: 'anna-university', name: 'Anna University' },
  { slug: 'osmania-university', name: 'Osmania University' },
  { slug: 'manipal-academy-of-higher-education', name: 'Manipal (MAHE)' },
  { slug: 'lovely-professional-university', name: 'LPU' },
  { slug: 'chandigarh-university', name: 'Chandigarh University' },
];

// "Preparing for an exam?" shortcuts: each entrance exam to the colleges it
// leads to and the most useful guide.
const HOME_EXAMS: { exam: string; detail: string; links: { label: string; to: string }[] }[] = [
  {
    exam: 'JEE Main & Advanced',
    detail: 'B.Tech, B.Arch',
    links: [
      { label: 'IITs', to: '/colleges?type=IIT' },
      { label: 'NITs', to: '/colleges?type=NIT' },
      { label: 'IIITs', to: '/colleges?type=IIIT' },
      { label: 'JoSAA guide', to: '/guides/josaa-counselling-explained' },
    ],
  },
  {
    exam: 'NEET (UG)',
    detail: 'MBBS',
    links: [{ label: 'Medical colleges', to: '/colleges?type=MEDICAL_COLLEGE' }],
  },
  {
    exam: 'CAT',
    detail: 'MBA, PGDM',
    links: [{ label: 'MBA colleges', to: '/colleges?type=MANAGEMENT_INSTITUTE' }],
  },
  {
    exam: 'CLAT',
    detail: 'BA LLB, LLM',
    links: [{ label: 'Law colleges', to: '/colleges?type=LAW_SCHOOL' }],
  },
  {
    exam: 'CUET (UG)',
    detail: 'BA, B.Sc, B.Com',
    links: [
      { label: 'Arts, science & commerce', to: '/colleges?type=ARTS_SCIENCE_COLLEGE' },
      { label: 'Universities', to: '/colleges?type=STATE_UNIVERSITY' },
    ],
  },
];

const HOME_FAQS: { q: string; a: string }[] = [
  {
    q: 'What is StudentReview.in?',
    a: 'StudentReview.in is an independent website where students review Indian colleges and universities: placements, faculty, infrastructure, hostel, administration and campus life. Applicants and parents use it to hear from people who actually study there before choosing a college.',
  },
  {
    q: 'Are the college reviews genuine?',
    a: 'Student experience reviews can only be written after verifying that you study or studied at the college, with an official college email or a college ID that our team checks by hand. Every review is also screened by our moderation before it is published.',
  },
  {
    q: 'Is my review anonymous?',
    a: 'Yes. Your name, email and ID are never shown with your review, not even to the college. Reviews show only whether you are a verified student or alumnus, and a batch year once a college has enough reviews that it cannot identify you.',
  },
  {
    q: 'Can colleges edit or delete reviews?',
    a: 'No. Colleges cannot edit, hide or remove reviews, and they cannot pay to change ratings. A college that claims its profile can only reply publicly to reviews and answer questions.',
  },
  {
    q: 'Is StudentReview free?',
    a: 'Yes. Reading reviews, writing reviews and asking questions are free for students and parents.',
  },
  {
    q: 'Can I review a college I applied to but did not join?',
    a: 'Yes. Admission-experience reviews are open to anyone who applied, whether you were admitted or not, and need no verification. They describe the counselling, interview and admission process rather than life as a student.',
  },
];

const HOME_VIDEO = {
  src: '/video/how-studentreview-works.mp4',
  poster: '/video/how-studentreview-works-poster.jpg',
  name: 'How StudentReview.in works',
  description:
    'A 20-second introduction to StudentReview.in: verified students review their colleges anonymously, and no college can edit or remove a review.',
  uploadDate: '2026-11-30',
  duration: 'PT21S',
};

function homeVideoStructuredData(origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: HOME_VIDEO.name,
    description: HOME_VIDEO.description,
    thumbnailUrl: `${origin}${HOME_VIDEO.poster}`,
    contentUrl: `${origin}${HOME_VIDEO.src}`,
    uploadDate: HOME_VIDEO.uploadDate,
    duration: HOME_VIDEO.duration,
  };
}

// ---- end homeContent ----

export { HOME_COLLEGE_TYPES, HOME_EXAMS, HOME_FAQS, HOME_POPULAR_COLLEGES, HOME_VIDEO, homeVideoStructuredData };
