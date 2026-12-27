// Editorial guides served at /guides/:slug (see guide.routes.ts). Written by
// the StudentReview team, evergreen on purpose: no cutoffs, dates, fees or
// package figures that go stale each admission cycle — those belong on
// college pages, sourced per year. Plain text only (every block is escaped
// when rendered), so no HTML ever goes in here.

export type GuideBlock =
  | { type: 'h2'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] };

export interface Guide {
  slug: string;
  title: string;
  // Used as the meta description, so keep it under ~160 characters.
  description: string;
  updatedAt: string; // ISO date
  blocks: GuideBlock[];
  // Colleges worth linking from this guide (institution slugs).
  relatedColleges: string[];
}

export const GUIDES: Guide[] = [
  {
    slug: 'how-to-choose-a-college-in-india',
    title: 'How to Choose a College in India: A Practical Checklist',
    description:
      'Approval, NIRF data, placement reports, full cost and what current students say: the checks that matter before you accept a seat.',
    updatedAt: '2026-09-26',
    relatedColleges: [],
    blocks: [
      {
        type: 'p',
        text: "Rank, brand and a relative's advice all matter, but the three to five years you actually spend at a college depend on things most brochures skip. Work through these checks in order. The first one is pass or fail.",
      },
      { type: 'h2', text: '1. Check the approval of the program, not just the college' },
      {
        type: 'p',
        text: 'A degree is only as useful as the approval behind it, and approval is given program by program. Confirm the exact program you are joining is approved by the right body:',
      },
      {
        type: 'ul',
        items: [
          'Engineering and management programs: AICTE',
          'Pharmacy: Pharmacy Council of India. Architecture: Council of Architecture',
          'Universities and the degrees they award: UGC',
          'Medicine: National Medical Commission. Law: Bar Council of India',
        ],
      },
      {
        type: 'p',
        text: "An unapproved program can cause problems later for government jobs, competitive exams and higher studies abroad. Check the regulator's own website rather than the college brochure.",
      },
      { type: 'h2', text: "2. Read the college's NIRF data, not just its rank" },
      {
        type: 'p',
        text: 'NIRF publishes the data each participating institution submits, including student strength, how many graduates were placed or went on to higher studies, median salary, and faculty numbers. Open the data sheet for the college you are considering and compare the figures that matter to you.',
      },
      {
        type: 'p',
        text: 'The overall rank blends teaching, research, graduation outcomes, outreach and perception. As an undergraduate, graduation outcomes matter far more to you than research output. A gap of a few places in the middle of the list tells you very little.',
      },
      { type: 'h2', text: '3. Ask for the placement report, then read it critically' },
      {
        type: 'ul',
        items: [
          'Ask for the report for your branch or specialisation, not the college-wide average.',
          'Look at the median salary as well as the average. A handful of very large offers can pull the average far above what most students get.',
          'Check how many students were eligible, how many opted out, and how many were actually placed.',
          'Read the company list. Are these recruiters who come back every year, and what roles did they hire for?',
        ],
      },
      { type: 'h2', text: '4. Work out the full cost' },
      {
        type: 'ul',
        items: [
          'Tuition for every year of the program, since fees often rise year on year',
          'Hostel and mess charges',
          'One-time charges such as admission, caution deposit and development fees',
          'Travel home during breaks',
          'Scholarships and fee waivers you are actually eligible for, not just the ones listed',
        ],
      },
      { type: 'h2', text: '5. Talk to current students' },
      {
        type: 'p',
        text: 'This is the step most people skip and the one that tells you the most. Ask about things only students know:',
      },
      {
        type: 'ul',
        items: [
          'How strict is attendance, and how is grading done?',
          'What is the hostel like in the hottest and wettest months?',
          'How does the administration respond when something goes wrong?',
          'Do students from your branch get the kind of placements the brochure shows?',
        ],
      },
      {
        type: 'p',
        text: "Easy ways to find them: the college's LinkedIn page (the Alumni tab lists graduates by year and field), the Instagram pages of college clubs, and reviews written by verified students.",
      },
      { type: 'h2', text: '6. Watch for red flags' },
      {
        type: 'ul',
        items: [
          "Pressure to pay a seat-booking amount before you've seen approval documents",
          'Placement claims with no company names or numbers behind them',
          'Online reviews that are almost all 5 stars and appeared in a burst around admission season',
          'Seat offers through agents or middlemen',
        ],
      },
      { type: 'h2', text: 'Where StudentReview fits' },
      {
        type: 'p',
        text: 'StudentReview collects anonymous reviews from students who verify with their official college email, so you can read what people who actually studied somewhere have to say. Coverage is still growing, so use it alongside the checks above rather than instead of them.',
      },
    ],
  },
  {
    slug: 'josaa-counselling-explained',
    title: 'JoSAA Counselling Explained: Choice Filling, Freeze, Float and Slide',
    description:
      'How JoSAA seat allocation works for IITs, NITs and IIITs: filling your choices, mock allotments, and what freeze, float and slide mean.',
    updatedAt: '2026-09-26',
    relatedColleges: [
      'indian-institute-of-technology-bombay',
      'indian-institute-of-technology-delhi',
      'national-institute-of-technology-tiruchirappalli',
      'national-institute-of-technology-warangal',
    ],
    blocks: [
      {
        type: 'p',
        text: 'JoSAA (the Joint Seat Allocation Authority) runs one common counselling process for the IITs, NITs, and the IIITs and other government-funded technical institutes (GFTIs) that take part. You fill a single ranked list of choices, and seats are allotted round by round based on your rank, category and preferences.',
      },
      { type: 'h2', text: 'Which rank counts where' },
      {
        type: 'ul',
        items: [
          'IITs admit on JEE Advanced ranks.',
          'NITs, participating IIITs and GFTIs admit on JEE Main ranks.',
          'If you are eligible for both, choices for all of them go into the same list.',
          'Some well-known institutes with IIIT in their name, such as IIIT Hyderabad and IIIT-Delhi, run their own admissions and are not part of JoSAA. Check each institute you are interested in.',
        ],
      },
      { type: 'h2', text: 'Choice filling: the step that matters most' },
      {
        type: 'p',
        text: 'You rank institute and program combinations in order of preference. The system gives you the highest choice on your list that your rank allows, which leads to a few simple rules:',
      },
      {
        type: 'ul',
        items: [
          'List choices in your true order of preference. Placing a "safe" choice above one you would rather have can only cost you the better seat.',
          'Fill plenty of choices. A short list increases the risk of ending up with nothing.',
          "Use previous years' opening and closing ranks, published on the JoSAA website, as a guide rather than a guarantee.",
          'NITs reserve half their seats for candidates from their home state, so the closing rank for home-state and other-state candidates can be very different.',
          'Before the deadline, check your final locked list carefully and keep a copy.',
        ],
      },
      { type: 'h2', text: 'Mock allotments' },
      {
        type: 'p',
        text: 'Before the real rounds, JoSAA publishes mock seat allocations based on the choices filled so far. Use them to see roughly where you stand and to reorder your list before it is locked.',
      },
      { type: 'h2', text: 'After a seat is allotted: freeze, float or slide' },
      {
        type: 'ul',
        items: [
          'Freeze: you accept the allotted seat and do not want to be considered for any other choice.',
          'Float: you accept the seat but want to be considered for any higher choice on your list, at any institute, in later rounds.',
          'Slide: you accept the seat but want to be considered only for higher choices within the same institute.',
        ],
      },
      {
        type: 'p',
        text: 'Whichever you pick, you must complete the reporting steps (uploading documents and paying the seat acceptance fee) by the deadline for that round, or the seat is cancelled. If you float or slide and get upgraded, the new seat replaces the old one.',
      },
      { type: 'h2', text: 'After JoSAA: CSAB special rounds' },
      {
        type: 'p',
        text: "Seats that remain vacant at NITs, participating IIITs and GFTIs are usually filled through CSAB special rounds after JoSAA ends. Registration, fees and rules differ from JoSAA, so read CSAB's own notices.",
      },
      { type: 'h2', text: 'Before you lock your list' },
      {
        type: 'p',
        text: 'Rank lists tell you where you can get in, not what it is like once you are there. For your top few choices, read what current students say about the branch, the hostel and placements before you decide the order.',
      },
    ],
  },
  {
    slug: 'nit-vs-iiit',
    title: 'NIT vs IIIT: Which Is Better? 2025 Cutoffs Compared',
    description:
      'NIT or IIIT, which is better? Official JoSAA 2025 closing ranks side by side, home-state quota, fees, branches, and a simple way to decide for your rank.',
    updatedAt: '2026-12-21',
    relatedColleges: [
      'national-institute-of-technology-tiruchirappalli',
      'national-institute-of-technology-karnataka-surathkal',
      'national-institute-of-technology-warangal',
      'indian-institute-of-information-technology-allahabad',
      'abv-indian-institute-of-information-technology-and-management-gwalior',
      'indian-institute-of-information-technology-guwahati',
    ],
    blocks: [
      {
        type: 'p',
        text: 'There is no single answer to "NIT or IIIT, which is best?". A top NIT is harder to get into than almost every IIIT, but a good IIIT can be a better choice than a lower NIT, especially for computer science. The ranks below are the official JoSAA 2025 final-round closing ranks, so you can compare real numbers instead of opinions.',
      },
      { type: 'h2', text: 'NIT vs IIIT in short' },
      {
        type: 'ul',
        items: [
          'Admission: both admit B.Tech students through JEE Main and JoSAA counselling.',
          'Quota: NITs keep about half their seats for students from their own state (Home State quota), so your state changes your chances a lot. Most government IIITs admit everyone on one All India list.',
          'Branches: NITs offer the full range of engineering branches; IIITs focus on computer science, electronics and IT.',
          'Size and age: there are 31 NITs, most of them decades old with large campuses and alumni networks. Most IIITs were set up after 2013 and are smaller.',
          'Fees: public-private partnership (PPP) IIITs usually charge more than NITs. Check each institute\'s fee page before choice filling.',
          'Status: NITs and the government IIITs are all Institutions of National Importance.',
        ],
      },
      { type: 'h2', text: 'NIT or IIIT which is best? (in short, Hinglish)' },
      {
        type: 'p',
        text: 'Top NIT (Trichy, Surathkal, Warangal) ka CSE almost har IIIT se upar hai. Lekin agar aapka rank kisi neeche wale NIT ke CSE tak hi pahunchta hai, toh IIIT Allahabad ya ABV-IIITM Gwalior jaise purane IIIT ka CSE/IT achha option ho sakta hai. Home State quota NIT mein bahut farak dalta hai, isliye apne state ka NIT zaroor check karo. Branch aur college dono dekho, sirf naam nahi.',
      },
      { type: 'h2', text: 'JoSAA 2025 closing ranks: CSE at NITs vs IIITs' },
      {
        type: 'p',
        text: 'B.Tech Computer Science (IIIT Allahabad: Information Technology), OPEN category, gender-neutral seats, final round of JoSAA 2025. NIT ranks are for the Other State quota; IIIT ranks are All India. A lower number means harder to get.',
      },
      {
        type: 'ul',
        items: [
          'NIT Tiruchirappalli: 1,449',
          'NIT Surathkal: 1,827',
          'NIT Warangal: 2,409',
          'NIT Rourkela: 3,431',
          'MNNIT Allahabad: 4,594',
          'NIT Calicut: 5,222',
          'MNIT Jaipur: 5,601',
          'IIIT Allahabad (Information Technology): 6,094',
          'VNIT Nagpur: 6,359',
          'NIT Kurukshetra: 7,037',
          'SVNIT Surat: 8,130',
          'ABV-IIITM Gwalior: 9,527',
          'NIT Durgapur: 9,836',
          'NIT Hamirpur: 12,586',
          'NIT Raipur: 13,559',
          'NIT Patna: 14,996',
          'IIIT Guwahati: 22,739',
        ],
      },
      {
        type: 'p',
        text: 'So IIIT Allahabad\'s IT seat closed between MNIT Jaipur and VNIT Nagpur CSE, and ABV-IIITM Gwalior CSE closed close to NIT Durgapur CSE. The newer IIITs close much later than most NITs. Full programme-wise tables, with every category, quota and the female-only pool, are on each college\'s admissions page on StudentReview.in.',
      },
      { type: 'h2', text: 'Your home state changes the answer' },
      {
        type: 'p',
        text: 'At an NIT, Home State seats are filled from a separate list, and the closing rank can be very different from the Other State rank. In JoSAA 2025, CSE at NIT Tiruchirappalli closed at 1,449 for Other State students but at 4,569 for Tamil Nadu students; at NIT Calicut it was 5,222 for Other State and 8,428 for Kerala students. The same held at NIT Surathkal (1,827 vs 2,800), NIT Warangal (2,409 vs 3,530) and NIT Rourkela (3,431 vs 7,853). Before deciding NIT vs IIIT, look up the Home State closing rank of the NIT in your own state.',
      },
      { type: 'h2', text: 'Branch or college: CSE at an IIIT vs another branch at a top NIT' },
      {
        type: 'p',
        text: 'Many students choose between a non-CSE branch at a top NIT and CSE at an IIIT. For reference, Electronics and Communication (ECE) at the top NITs closed at 3,283 (Trichy), 4,347 (Surathkal), 5,057 (Warangal) and 5,785 (Rourkela) for Other State students in 2025. If you are sure you want a software career, CSE or IT at a well-established IIIT is a strong choice. If you are unsure, or interested in core electronics, power or mechanical work, a top NIT gives you more branches, a bigger campus and a larger alumni network.',
      },
      { type: 'h2', text: 'How to decide in 4 steps' },
      {
        type: 'ol',
        items: [
          'List every NIT and IIIT branch your rank can realistically get, using last year\'s final-round closing ranks for your category, quota and gender pool.',
          'Mark the branches you actually want to study. A college you like with a branch you dislike is a four-year problem.',
          'Compare fees, location and campus for the shortlist. PPP IIITs can cost noticeably more over four years.',
          'Read what current students say about placements, faculty and hostel life at each shortlisted college, and fill your choices in that order.',
        ],
      },
      {
        type: 'p',
        text: 'Ranks change every year, so use these as a guide, not a promise, and always confirm on josaa.admissions.nic.in before choice filling. If you study at an NIT or IIIT, an honest anonymous review of your college on StudentReview.in helps the next batch make this exact decision.',
      },
    ],
  },
  {
    slug: "highest-median-salary-colleges-india",
    title: "Highest Placement Colleges in India by Median Salary (NIRF 2025)",
    description: "IITs, NITs, IIMs, NLUs and DU colleges ranked by official median salary and placement rate for the 2023-24 batch, from NIRF 2025 data.",
    updatedAt: "2026-12-22",
    relatedColleges: [
      "international-institute-of-information-technology-hyderabad",
      "indian-institute-of-technology-patna",
      "indian-institute-of-technology-hyderabad",
      "indian-institute-of-technology-bhu-varanasi",
      "indian-institute-of-management-bangalore",
      "west-bengal-national-university-of-juridical-sciences",
      "hindu-college"
    ],
    blocks: [
      {
        type: "p",
        text: "Every college ranked by NIRF has to publish its placement record: how many students graduated, how many were placed, the median salary and how many went on to higher studies. These are the colleges' own figures, submitted to the Ministry of Education for NIRF 2025, and they are far more reliable than the \"highest package\" numbers in brochures. Below are 114 well-known colleges ranked by the median salary of their 2023-24 graduating batch."
      },
      {
        type: "h2",
        text: "Top 10 engineering colleges by median salary (B.Tech, 2023-24)"
      },
      {
        type: "ol",
        items: [
          "IIIT Hyderabad: ₹32 lakh median, 177 of 188 graduates placed (94%)",
          "IIT Patna: ₹22.5 lakh median, 320 of 335 graduates placed (96%)",
          "IIT Hyderabad: ₹21 lakh median, 306 of 399 graduates placed (77%)",
          "IIT (BHU) Varanasi: ₹20 lakh median, 996 of 1,073 graduates placed (93%)",
          "IIT Kharagpur: ₹19.8 lakh median, 517 of 679 graduates placed (76%)",
          "IIT Bombay: ₹19.6 lakh median, 731 of 990 graduates placed (74%)",
          "IIT Guwahati: ₹19.5 lakh median, 658 of 856 graduates placed (77%)",
          "IIT Indore: ₹19.5 lakh median, 234 of 331 graduates placed (71%)",
          "IIT Kanpur: ₹19.4 lakh median, 754 of 1,133 graduates placed (67%)",
          "IIT Delhi: ₹19.1 lakh median, 711 of 946 graduates placed (75%)"
        ]
      },
      {
        type: "p",
        text: "The median is the middle salary among students who were placed: half earned more, half earned less. It is a much better guide than the average or the highest package, which a handful of very large offers can inflate."
      },
      {
        type: "h2",
        text: "IITs ranked by median salary"
      },
      {
        type: "p",
        text: "Figures are for 4-year B.Tech programmes. Newer and smaller IITs graduate fewer students, so one batch can move their median a lot from year to year."
      },
      {
        type: "ol",
        items: [
          "IIT Patna: ₹22.5 lakh median, 320 of 335 graduates placed (96%)",
          "IIT Hyderabad: ₹21 lakh median, 306 of 399 graduates placed (77%)",
          "IIT (BHU) Varanasi: ₹20 lakh median, 996 of 1,073 graduates placed (93%)",
          "IIT Kharagpur: ₹19.8 lakh median, 517 of 679 graduates placed (76%)",
          "IIT Bombay: ₹19.6 lakh median, 731 of 990 graduates placed (74%)",
          "IIT Guwahati: ₹19.5 lakh median, 658 of 856 graduates placed (77%)",
          "IIT Indore: ₹19.5 lakh median, 234 of 331 graduates placed (71%)",
          "IIT Kanpur: ₹19.4 lakh median, 754 of 1,133 graduates placed (67%)",
          "IIT Delhi: ₹19.1 lakh median, 711 of 946 graduates placed (75%)",
          "IIT Mandi: ₹18.5 lakh median, 196 of 280 graduates placed (70%)",
          "IIT Madras: ₹17.5 lakh median, 549 of 714 graduates placed (77%)",
          "IIT Roorkee: ₹17 lakh median, 769 of 1,102 graduates placed (70%)",
          "IIT Ropar: ₹17 lakh median, 220 of 321 graduates placed (69%)",
          "IIT Bhubaneswar: ₹14 lakh median, 254 of 321 graduates placed (79%)",
          "IIT Gandhinagar: ₹14 lakh median, 160 of 214 graduates placed (75%)",
          "IIT (ISM) Dhanbad: ₹12 lakh median, 714 of 884 graduates placed (81%)",
          "IIT Bhilai: ₹12 lakh median, 116 of 162 graduates placed (72%)",
          "IIT Jodhpur: ₹12 lakh median, 322 of 418 graduates placed (77%)",
          "IIT Palakkad: ₹12 lakh median, 105 of 156 graduates placed (67%)",
          "IIT Jammu: ₹11.7 lakh median, 113 of 178 graduates placed (63%)",
          "IIT Dharwad: ₹11.6 lakh median, 95 of 154 graduates placed (62%)",
          "IIT Tirupati: ₹11 lakh median, 114 of 205 graduates placed (56%)"
        ]
      },
      {
        type: "h2",
        text: "NITs ranked by median salary"
      },
      {
        type: "ol",
        items: [
          "NIT Rourkela: ₹15.3 lakh median, 821 of 1,011 graduates placed (81%)",
          "NIT Tiruchirappalli: ₹14.3 lakh median, 791 of 1,029 graduates placed (77%)",
          "NIT Warangal: ₹14.2 lakh median, 650 of 909 graduates placed (72%)",
          "NIT Karnataka, Surathkal: ₹14 lakh median, 756 of 986 graduates placed (77%)",
          "NIT Calicut: ₹12.5 lakh median, 799 of 902 graduates placed (89%)",
          "NIT Durgapur: ₹11.2 lakh median, 566 of 810 graduates placed (70%)",
          "Malaviya NIT Jaipur: ₹11 lakh median, 603 of 733 graduates placed (82%)",
          "Maulana Azad NIT Bhopal: ₹11 lakh median, 863 of 963 graduates placed (90%)",
          "NIT Silchar: ₹11 lakh median, 520 of 823 graduates placed (63%)",
          "NIT Hamirpur: ₹10.1 lakh median, 632 of 757 graduates placed (83%)",
          "Sardar Vallabhbhai NIT, Surat: ₹9.68 lakh median, 596 of 808 graduates placed (74%)",
          "NIT Kurukshetra: ₹9 lakh median, 590 of 1,100 graduates placed (54%)",
          "Visvesvaraya NIT Nagpur: ₹9 lakh median, 575 of 756 graduates placed (76%)",
          "NIT Raipur: ₹8.5 lakh median, 724 of 1,000 graduates placed (72%)",
          "Dr. B. R. Ambedkar NIT Jalandhar: ₹7.94 lakh median, 720 of 1,082 graduates placed (67%)",
          "NIT Patna: ₹7 lakh median, 591 of 738 graduates placed (80%)"
        ]
      },
      {
        type: "h2",
        text: "Other engineering colleges and universities (B.Tech)"
      },
      {
        type: "ol",
        items: [
          "IIIT Hyderabad: ₹32 lakh median, 177 of 188 graduates placed (94%)",
          "Birla Institute of Technology and Science, Pilani: ₹17.7 lakh median, 2,554 of 2,883 graduates placed (89%)",
          "Netaji Subhas University of Technology: ₹16.5 lakh median, 1,362 of 1,725 graduates placed (79%)",
          "Delhi Technological University: ₹13.3 lakh median, 1,759 of 2,412 graduates placed (73%)",
          "Shiv Nadar University: ₹12.6 lakh median, 408 of 687 graduates placed (59%)",
          "COEP Technological University: ₹10.5 lakh median, 587 of 741 graduates placed (79%)",
          "Jadavpur University: ₹10.5 lakh median, 790 of 868 graduates placed (91%)",
          "Thapar Institute of Engineering and Technology: ₹10 lakh median, 1,708 of 2,082 graduates placed (82%)",
          "Vellore Institute of Technology: ₹8.99 lakh median, 4,031 of 5,964 graduates placed (68%)",
          "Indian Institute of Engineering Science and Technology, Shibpur: ₹8.5 lakh median, 530 of 617 graduates placed (86%)",
          "Anna University: ₹8 lakh median, 1,149 of 1,588 graduates placed (72%)",
          "Chandigarh University: ₹8 lakh median, 1,087 of 2,933 graduates placed (37%)",
          "Lovely Professional University: ₹8 lakh median, 2,754 of 3,891 graduates placed (71%)",
          "Amrita Vishwa Vidyapeetham: ₹7.75 lakh median, 1,879 of 2,634 graduates placed (71%)",
          "Kalinga Institute of Industrial Technology: ₹7.4 lakh median, 1,236 of 3,547 graduates placed (35%)",
          "PSG College of Technology: ₹7 lakh median, 831 of 1,114 graduates placed (75%)",
          "Graphic Era (Deemed to be University): ₹6.5 lakh median, 662 of 1,072 graduates placed (62%)"
        ]
      },
      {
        type: "h2",
        text: "IIMs and top B-schools ranked by median salary (MBA/PGDM)"
      },
      {
        type: "p",
        text: "B-school placement rates are close to 100% because most students join for placements. That makes the median, not the placement rate, the number to compare."
      },
      {
        type: "ol",
        items: [
          "IIM Bangalore: ₹32.5 lakh median, 517 of 517 graduates placed (100%)",
          "S. P. Jain Institute of Management and Research: ₹31.5 lakh median, 292 of 292 graduates placed (100%)",
          "IIM Ahmedabad: ₹31 lakh median, 434 of 444 graduates placed (98%)",
          "IIM Calcutta: ₹30 lakh median, 528 of 528 graduates placed (100%)",
          "IIM Lucknow: ₹30 lakh median, 614 of 614 graduates placed (100%)",
          "XLRI Xavier School of Management: ₹28 lakh median, 382 of 384 graduates placed (99%)",
          "IIM Kozhikode: ₹27 lakh median, 547 of 547 graduates placed (100%)",
          "IIM Shillong: ₹25.7 lakh median, 281 of 281 graduates placed (100%)",
          "IIM Indore: ₹25.5 lakh median, 633 of 635 graduates placed (100%)",
          "Indian Institute of Foreign Trade: ₹25 lakh median, 399 of 399 graduates placed (100%)",
          "SVKM's Narsee Monjee Institute of Management Studies: ₹20 lakh median, 600 of 600 graduates placed (100%)",
          "IIM Rohtak: ₹19.3 lakh median, 227 of 227 graduates placed (100%)",
          "IIM Tiruchirappalli: ₹18.1 lakh median, 383 of 386 graduates placed (99%)",
          "IIM Ranchi: ₹18 lakh median, 340 of 340 graduates placed (100%)",
          "IIM Udaipur: ₹18 lakh median, 315 of 315 graduates placed (100%)",
          "IIM Raipur: ₹17.5 lakh median, 302 of 302 graduates placed (100%)",
          "IIM Nagpur: ₹16 lakh median, 255 of 259 graduates placed (98%)",
          "Institute of Management Technology Ghaziabad: ₹15.9 lakh median, 585 of 608 graduates placed (96%)",
          "IIM Amritsar: ₹15.6 lakh median, 277 of 278 graduates placed (100%)",
          "IIM Visakhapatnam: ₹15.5 lakh median, 255 of 267 graduates placed (96%)",
          "IIM Kashipur: ₹15 lakh median, 308 of 318 graduates placed (97%)",
          "Symbiosis International University: ₹12.7 lakh median, 2,643 of 3,384 graduates placed (78%)",
          "Tata Institute of Social Sciences: ₹8.99 lakh median, 987 of 1,321 graduates placed (75%)"
        ]
      },
      {
        type: "h2",
        text: "National law universities ranked by median salary (5-year LLB)"
      },
      {
        type: "ol",
        items: [
          "West Bengal National University of Juridical Sciences: ₹20 lakh median, 122 of 127 graduates placed (96%)",
          "Gujarat National Law University: ₹18 lakh median, 175 of 181 graduates placed (97%)",
          "Symbiosis Law School, Pune: ₹18 lakh median, 275 of 301 graduates placed (91%)",
          "NALSAR University of Law: ₹17.5 lakh median, 108 of 115 graduates placed (94%)",
          "National Law School of India University: ₹16 lakh median, 70 of 85 graduates placed (82%)"
        ]
      },
      {
        type: "h2",
        text: "Delhi University and other arts, science and commerce colleges (3-year UG)"
      },
      {
        type: "p",
        text: "Placement rates here look low because most graduates of 3-year programmes go on to a master's, a professional course or competitive exams rather than a job. Compare the median salary of those who were placed, not the placement rate."
      },
      {
        type: "ol",
        items: [
          "Hindu College: ₹9.5 lakh median, 192 of 1,323 graduates placed (15%)",
          "Lady Shri Ram College for Women: ₹9.25 lakh median, 350 of 1,299 graduates placed (27%)",
          "Shri Ram College of Commerce: ₹8.45 lakh median, 525 of 937 graduates placed (56%)",
          "Miranda House: ₹7.5 lakh median, 252 of 1,600 graduates placed (16%)",
          "St. Xavier's College, Kolkata: ₹6 lakh median, 371 of 2,073 graduates placed (18%)",
          "St. Xavier's College, Mumbai: ₹6 lakh median, 201 of 834 graduates placed (24%)",
          "Christ University: ₹5.36 lakh median, 2,783 of 5,056 graduates placed (55%)",
          "Loyola College, Chennai: ₹4.5 lakh median, 859 of 2,002 graduates placed (43%)",
          "Madras Christian College: ₹4 lakh median, 311 of 1,507 graduates placed (21%)"
        ]
      },
      {
        type: "h2",
        text: "What these numbers do and do not tell you"
      },
      {
        type: "ul",
        items: [
          "They are self-reported by each college to NIRF. NIRF can penalise wrong data, but it does not audit every figure.",
          "They are college-wide. CSE students usually sit well above the median and civil or metallurgy students below it, so ask current students about your branch.",
          "\"Placed\" counts only students who took a job. Students who went for higher studies are reported separately, so a low placement rate is not always bad news.",
          "Salaries are annual cost-to-company offers, not take-home pay.",
          "One batch can be unusual. Each college page on StudentReview shows the last three batches so you can see the trend."
        ]
      },
      {
        type: "h2",
        text: "How to use this list"
      },
      {
        type: "ol",
        items: [
          "Shortlist colleges you can realistically get into, using JoSAA, CLAT, CAT or CUET cutoffs.",
          "Compare their median salary and placement rate for the last three batches, not just the latest one.",
          "Open each college's Placements page on StudentReview for the full NIRF table and a link to the original PDF.",
          "Read what current students say about placements for your branch: which companies came, how the placement cell helped and what the median hides."
        ]
      },
      {
        type: "p",
        text: "Source: NIRF India Rankings 2025, data submitted by each institution (nirfindia.org). StudentReview is not affiliated with any college. If you studied at one of these colleges, your anonymous review helps the next batch see what the numbers leave out."
      }
    ]
  },
  {
    slug: 'iit-vs-nit-vs-iiit',
    title: 'IIT vs NIT vs IIIT: Which Is Better? Quick Comparison',
    description:
      'IIT vs IIIT vs NIT at a glance: admission exam, branches, fees and who runs them, plus a straight answer on which is better for CSE and how to decide.',
    updatedAt: '2026-11-26',
    relatedColleges: [
      'indian-institute-of-technology-bombay',
      'indian-institute-of-technology-madras',
      'national-institute-of-technology-tiruchirappalli',
      'national-institute-of-technology-karnataka-surathkal',
      'international-institute-of-information-technology-hyderabad',
      'indraprastha-institute-of-information-technology-delhi',
    ],
    blocks: [
      {
        type: 'p',
        text: 'All three are respected routes into engineering, but they differ in how you get in and how they are run, and the right choice often comes down to the specific program rather than the three letters in the name.',
      },
      { type: 'h2', text: 'IIT vs NIT vs IIIT at a glance' },
      {
        type: 'ul',
        items: [
          'Entrance exam: IITs admit through JEE Advanced; NITs through JEE Main; most IIITs through JEE Main, while a few run their own admissions.',
          'Branches: IITs and NITs offer a wide range of engineering branches; most IIITs focus on computer science, electronics and IT.',
          'Who runs them: IITs and NITs are Institutions of National Importance; IIITs may be central, public-private partnership (PPP), state or deemed institutes.',
          'Home-state quota: NITs reserve half their seats for students from their home state; IITs have no home-state quota.',
          'Fees: IIT and NIT fees are set centrally; PPP, state and deemed IIITs set their own and can cost noticeably more.',
          'Best for: IITs for the widest choice and research; NITs for many branches across every state; established IIITs for computer science.',
        ],
      },
      { type: 'h2', text: 'IIT vs IIIT: which is better?' },
      {
        type: 'p',
        text: 'Overall, IITs are harder to get into and offer more: more branches, more research, larger alumni networks and a wider mix of recruiters. But for computer science specifically, the established IIITs, such as IIIT Hyderabad, IIIT-Delhi, IIIT Bangalore and IIIT Allahabad, are strong options, and CSE at one of them can be a better fit than a branch you do not want at an IIT. Newer IIITs are a different case: many are still building campuses, faculty and placement records, so judge each one on its own.',
      },
      {
        type: 'ul',
        items: [
          'Choose the IIT if you want a non-CS branch, research, or the flexibility to change direction later.',
          'Consider an established IIIT if you are sure about computer science and its CSE program, faculty and placement report hold up against the IIT branch you can get.',
          'Is an IIIT a tier 1 college? The established ones are often treated as tier 1 for CSE; most newer IIITs are not yet. "Tier" is informal, so compare data, not labels.',
        ],
      },
      { type: 'h2', text: 'How you get in' },
      {
        type: 'ul',
        items: [
          'IITs: JEE Advanced, which you become eligible for through JEE Main. Seats are allotted through JoSAA.',
          'NITs: JEE Main ranks through JoSAA, with half the seats at each NIT reserved for candidates from its home state.',
          'IIITs: it depends on the institute. The government-funded and public-private partnership IIITs mostly admit through JEE Main and JoSAA, while some, such as IIIT Hyderabad and IIIT-Delhi, run their own admission processes.',
        ],
      },
      { type: 'h2', text: 'How they are run' },
      {
        type: 'p',
        text: 'IITs and NITs are Institutions of National Importance set up under Acts of Parliament. IIITs are a mix: some are central institutions, some are run as public-private partnerships, and others are state or deemed universities. That affects fees, governance and how much each campus has grown, so it is worth checking for the specific IIIT you are considering.',
      },
      { type: 'h2', text: 'What is an IIIT, exactly?' },
      {
        type: 'p',
        text: '"IIIT" (Indian or International Institute of Information Technology) is a name shared by institutes that are set up and run in quite different ways. They broadly fall into four groups:',
      },
      {
        type: 'ul',
        items: [
          'Centrally funded IIITs, such as IIIT Allahabad and ABV-IIITM Gwalior, run by the central government.',
          'Public-private partnership (PPP) IIITs, set up jointly by the central government, a state government and industry partners. Several of these are relatively new.',
          'State IIITs, such as IIIT-Delhi, set up by a state government.',
          'Deemed universities, such as IIIT Hyderabad and IIIT Bangalore, which run their own admissions.',
        ],
      },
      {
        type: 'p',
        text: 'Most IIITs concentrate on computer science, electronics and related fields, while NITs and IITs offer a much wider range of engineering branches.',
      },
      { type: 'h2', text: 'IIIT kya hota hai? (in short)' },
      {
        type: 'p',
        text: 'IIIT ka matlab hai Indian (ya International) Institute of Information Technology. Ye mainly computer science, electronics aur IT se jude courses padhate hain. Kuch IIIT central government ke hain, kuch public-private partnership (PPP) mein chalte hain, kuch state ke hain, aur kuch deemed universities hain. Zyada tar IIIT mein admission JEE Main aur JoSAA se hota hai, lekin IIIT Hyderabad aur IIIT-Delhi jaise kuch institute apna alag admission process chalate hain. Kaunsa IIIT accha hai, ye uske program, faculty, campus aur placements dekh kar tay karein, sirf naam se nahi.',
      },
      { type: 'h2', text: 'Is an IIIT better than an NIT?' },
      {
        type: 'p',
        text: 'Neither is better across the board. The established IIITs have strong reputations in computer science, and some are among the most sought-after options for that branch. Some newer IIITs are still building their campuses, faculty and placement networks. NITs are older and larger, offer many branches, and have long-standing recruiter relationships. Compare the specific institute and program:',
      },
      {
        type: 'ul',
        items: [
          'If you want computer science, compare the CSE program at the IIIT with the CSE program at the NIT: curriculum, electives, faculty and the branch-wise placement report.',
          'If you are unsure about your branch, an NIT gives more room to switch or add a minor in a different field.',
          'For a newer IIIT, check whether it runs from its own permanent campus, and how many batches have graduated.',
          'Check the full fees. PPP and state IIITs can cost noticeably more than NITs.',
          'Ask current students how the teaching, hostels and administration actually work day to day.',
        ],
      },
      { type: 'h2', text: 'IIT vs NIT' },
      {
        type: 'p',
        text: 'IITs admit through JEE Advanced and are generally the hardest to get into, with large research programs and alumni networks. NITs admit through JEE Main and are spread across almost every state. The older NITs are highly regarded, and a sought-after branch at a top NIT can be a better fit than a branch you do not want at an IIT. The questions below apply to that choice too.',
      },
      { type: 'h2', text: 'College or branch? The real trade-off' },
      {
        type: 'p',
        text: 'The hardest decision is usually a better-known institute with a branch you are less keen on, against a less famous institute with the branch you want. There is no universal answer, but these questions help:',
      },
      {
        type: 'ul',
        items: [
          'Do you know what you want to work on? If so, the branch and its curriculum matter more.',
          'Can you change branch, or add a minor or dual degree, after the first year? Rules differ a lot between institutes.',
          'Do students from that branch actually get placed in the roles you want? Look at the branch-wise report, not the headline figure.',
          'How much do location, internships nearby and total cost matter to your family?',
        ],
      },
      { type: 'h2', text: 'What to compare instead of the name' },
      {
        type: 'ul',
        items: [
          'The curriculum and electives of the exact program',
          'Branch-change, minor and dual-degree policies',
          'The branch-wise placement report, including the median',
          'Location, internship access and the full cost of the degree',
          'What current students in that branch say about teaching, hostel life and the administration',
        ],
      },
    ],
  },
  {
    slug: 'how-to-spot-fake-college-reviews',
    title: 'How to Spot Fake College Reviews (and Read Real Ones Properly)',
    description:
      'Warning signs of fake or paid college reviews, how to read genuine reviews properly, and what to check beyond reviews before you decide.',
    updatedAt: '2026-09-26',
    relatedColleges: [],
    blocks: [
      {
        type: 'p',
        text: 'Online reviews can be the most honest source of information about a college, or the least. Bunches of glowing reviews posted in the same week are a common sign of organised reviewing, often a college asking a batch to post during admission season. These checks help you tell the difference.',
      },
      { type: 'h2', text: 'Signs a review may not be genuine' },
      {
        type: 'ul',
        items: [
          'Many 5-star reviews posted within a few days, followed by months of silence',
          'Generic praise with no specifics: "best faculty, best placements, good infrastructure"',
          'Reviewer accounts with a single review ever, or accounts that gave several competing colleges 5 stars',
          'The same phrases repeated across different reviews',
          'Reviews that read like the brochure',
        ],
      },
      { type: 'h2', text: 'How to read genuine reviews' },
      {
        type: 'ul',
        items: [
          'Read the 1 to 3 star reviews first. They tell you what goes wrong and how the college handles it.',
          'Look for patterns across several reviews rather than reacting to one angry or ecstatic one.',
          'Check the date. A review from five years ago may describe a different hostel, curriculum or placement cell.',
          "Separate problems with the college from one person's branch, batch or bad luck.",
          'Give more weight to reviews from verified students.',
        ],
      },
      { type: 'h2', text: 'Check beyond reviews' },
      {
        type: 'ul',
        items: [
          'Ask for the placement report with company names and the number of offers, and compare it with the data the college submitted to NIRF.',
          'Confirm the approval of the exact program with the regulator.',
          'Talk to two or three current students directly, for example through the Alumni tab on the college\'s LinkedIn page.',
        ],
      },
      { type: 'h2', text: 'How StudentReview handles this' },
      {
        type: 'ul',
        items: [
          'Reviewers can verify with their official college email to earn the Verified Student badge. Personal email providers are not accepted.',
          'Names are never shown, and reviews publish in batches so the timing cannot identify anyone.',
          'Near-identical reviews posted on the same college are flagged for a human moderator.',
          "Colleges can reply publicly, but cannot pay to remove a genuine review.",
          'Rankings adjust for the number of reviews and require a minimum number before a college is ranked, so a couple of 5-star reviews cannot put a college at the top.',
        ],
      },
    ],
  },
  {
    slug: 'private-deemed-state-autonomous-college-types',
    title: 'Private, Deemed, State or Autonomous? What College Labels Mean in India',
    description:
      'Central, state, private and deemed universities, institutes of national importance, affiliated and autonomous colleges, and PGDM institutes, explained.',
    updatedAt: '2026-10-31',
    relatedColleges: [],
    blocks: [
      {
        type: 'p',
        text: 'Indian colleges carry labels like "deemed to be university", "autonomous" or "affiliated to". They are not marketing words. They decide who awards your degree, who sets your syllabus and exams, and which regulator you can turn to if something goes wrong.',
      },
      { type: 'h2', text: 'Universities: the bodies that award degrees' },
      {
        type: 'ul',
        items: [
          'Central university: set up by an Act of Parliament and funded by the central government.',
          'State university: set up by an Act of a state legislature. Many state universities also affiliate colleges and award the degrees for them.',
          'Private university: set up by an Act of a state legislature with a private sponsoring body. It awards its own degrees, but generally cannot affiliate other colleges.',
          'Deemed to be university: an institution the central government, on the advice of UGC, has declared a university under Section 3 of the UGC Act. It awards its own degrees.',
          'Institute of National Importance: declared by an Act of Parliament, such as the IITs, NITs and AIIMS. These award their own degrees.',
        ],
      },
      { type: 'h2', text: 'Colleges: where many students actually study' },
      {
        type: 'ul',
        items: [
          "Affiliated college: teaches the program, but the affiliating university sets the syllabus, conducts the exams and awards the degree. Your degree carries the university's name.",
          'Autonomous college: still affiliated, and the degree still comes from the university, but the college sets its own syllabus and conducts its own exams.',
          'Constituent college: a college run by the university itself, usually on or near its campus.',
        ],
      },
      { type: 'h2', text: 'PGDM institutes: a diploma, not a degree' },
      {
        type: 'p',
        text: 'Many business schools are standalone institutes approved by AICTE. They award a Post Graduate Diploma in Management (PGDM) rather than an MBA degree. A PGDM from a well-regarded institute is widely accepted by employers, but check whether it has the equivalence you need if you plan to pursue a PhD or a government job that asks for a degree.',
      },
      { type: 'h2', text: 'What the labels do not tell you' },
      {
        type: 'p',
        text: 'Legal status says nothing about quality. A small affiliated college can teach better than a large private university, and the reverse is just as common. NAAC accreditation, NIRF data and what current students say are better guides to quality. The label only tells you who is responsible for your degree.',
      },
      { type: 'h2', text: 'How to check a college yourself' },
      {
        type: 'ol',
        items: [
          "Find the university on UGC's official list of universities, and check that it is not on UGC's list of fake universities.",
          'For an affiliated or autonomous college, confirm the affiliation on the university\'s own website, not just the college\'s.',
          'For engineering, management, pharmacy and similar programs, confirm the exact program is approved by the relevant regulator, such as AICTE.',
          'Check the NAAC grade and its validity date. Accreditation expires and has to be renewed.',
          'Read what current students say about how exams, results and degree certificates are actually handled.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-check-college-placement-claims',
    title: "How to Check a College's Real Placement Record (NIRF Data)",
    description:
      'Why "100% placement" and highest packages mislead, how to read a NIRF placement table step by step, and real examples from NIRF 2025 data.',
    updatedAt: '2026-12-28',
    relatedColleges: [
      'indian-institute-of-technology-kanpur',
      'hindu-college',
      'national-institute-of-technology-patna',
      'international-institute-of-information-technology-hyderabad',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Placement numbers are the most advertised and least explained figures in Indian admissions. A banner with one large package says very little about what happens to a typical student. These checks help you get from the headline to the real picture.',
      },
      { type: 'h2', text: 'Why the headline numbers mislead' },
      {
        type: 'ul',
        items: [
          'The highest package describes one student, often from one branch, and is sometimes an international offer converted at a favourable exchange rate.',
          'An average can be pulled up by a few very large offers. The median, the package of the student in the middle, is far more useful.',
          '"100% placement" usually counts only students who registered for placements, and may leave out those who opted out, did not meet eligibility criteria or did not get an offer.',
          'Counting offers instead of students inflates the numbers when one student receives several offers.',
          'A CTC figure can include joining bonuses, relocation allowances, performance pay and stock options that are not part of the monthly salary.',
        ],
      },
      { type: 'h2', text: 'Questions to ask the placement cell' },
      {
        type: 'ol',
        items: [
          'How many students were in the graduating batch, how many registered for placements, and how many unique students got at least one offer?',
          'What was the median package, for my branch or specialisation specifically?',
          'Which companies hired, how many students did each hire, and for what roles?',
          'How much of the quoted CTC is fixed pay?',
          'Are internship-to-job conversions and offers from companies linked to the college included?',
          'Can I see the full placement report rather than a brochure page?',
        ],
      },
      { type: 'h2', text: 'Cross-check against NIRF data' },
      {
        type: 'p',
        text: "Colleges that take part in NIRF submit placement data for their graduating batches, including the number of students placed, the number who went on to higher studies, and the median salary. This data is published with the rankings. Compare it with the college's own claims. Large gaps between the two are worth asking about.",
      },
      { type: 'h2', text: 'How to read a NIRF placement table, step by step' },
      {
        type: 'p',
        text: "Each college's NIRF data sheet has one placement table per programme (4-year UG, 2-year PG and so on), with three graduating batches. StudentReview shows the same figures on each college's Placements tab. Read it in this order:",
      },
      {
        type: 'ol',
        items: [
          'Pick the row for your programme. A college can have a strong MBA and a weak B.Tech, or the other way round, so ignore the programmes you are not applying for.',
          'Work out placed out of graduated, not placed out of students who registered. This is the number that "100% placement" banners avoid.',
          'Add the students who went on to higher studies. Placed plus higher studies, out of graduated, tells you how many students had a clear next step. The rest are the ones a brochure never mentions.',
          'Read the median salary as the middle package among students who were placed. If only a small share was placed, the median describes that small group, not the whole batch.',
          'Compare all three batches. One good year can be luck. A median or placement rate that keeps falling is a trend worth asking about.',
        ],
      },
      { type: 'h2', text: 'Three real examples from NIRF 2025 data' },
      {
        type: 'p',
        text: "These are the colleges' own figures for the 2023-24 graduating batch, as submitted for NIRF 2025. They are not criticisms of any college. They show why one number on its own can mislead.",
      },
      {
        type: 'ul',
        items: [
          'IIT Kanpur, B.Tech: 754 of 1,133 graduates were placed, which looks like only 67%. But another 283 went on to higher studies, so 1,037 of 1,133 (about 92%) had a job or a place for further study. A low placement rate is not always bad news; check the higher studies column first.',
          'Hindu College (Delhi University), 3-year UG: the median salary of ₹9.5 lakh looks excellent, but only 192 of 1,323 graduates (about 15%) were placed, while 723 went on to higher studies. Most students at an arts and science college go on to a master\'s degree, so the median describes a small group. Choose such a college for its teaching and further-study record, not its median package.',
          'NIT Patna, B.Tech: 601 of 626 graduates were placed in 2022-23, with a median of ₹9.88 lakh. In 2023-24, 591 of 738 were placed (80%) and the median was ₹7 lakh. One batch is not a verdict, but this is exactly the kind of change to ask current students about.',
        ],
      },
      {
        type: 'p',
        text: 'To compare many colleges at once, see our list of colleges ranked by NIRF median salary, and open the Placements tab on any college page for its full three-year table.',
      },
      { type: 'h2', text: 'Talk to the people who were placed (or were not)' },
      {
        type: 'ul',
        items: [
          "Use the Alumni tab on the college's LinkedIn page to see where recent graduates of your branch actually work.",
          'Ask final-year students how many of their classmates are still looking for a job.',
          'Read student reviews for how the placement cell treats students outside the top of the batch.',
        ],
      },
    ],
  },
  {
    slug: 'questions-to-ask-current-students',
    title: 'Questions to Ask Current Students Before You Take Admission',
    description:
      'What to ask current students about academics, attendance, hostels, safety, hidden fees and placements, and where to find students to ask.',
    updatedAt: '2026-10-31',
    relatedColleges: [],
    blocks: [
      {
        type: 'p',
        text: 'A brochure tells you what a college wants you to know. Current students can tell you what it is like to live there. Twenty minutes with two or three students is one of the most useful things you can do before you accept a seat. These questions help you use that time well.',
      },
      { type: 'h2', text: 'Academics' },
      {
        type: 'ul',
        items: [
          'How many classes are actually taught by permanent faculty?',
          'What is the attendance rule, and how strictly is it enforced?',
          'Are exams and results on time, or are there regular delays?',
          'How easy is it to change branch, pick electives or take a minor?',
        ],
      },
      { type: 'h2', text: 'Hostel, food and daily life' },
      {
        type: 'ul',
        items: [
          'Is a hostel room guaranteed for every year, and how many students share a room?',
          'How is the mess food, and can you opt out of it?',
          'What are the hostel rules on timings, visitors and leaving campus?',
          'How reliable are the water supply, electricity and internet?',
        ],
      },
      { type: 'h2', text: 'Safety and support' },
      {
        type: 'ul',
        items: [
          'Is ragging taken seriously, and what happens when someone reports it?',
          'Who do students go to with a complaint, and does anything change?',
          'Is there a counsellor or student support cell that students actually use?',
        ],
      },
      { type: 'h2', text: 'Money' },
      {
        type: 'ul',
        items: [
          'Beyond tuition, what did you pay in the first year for hostel, mess, exams, uniforms, transport and events?',
          'Did fees go up partway through the course?',
          'How long did scholarships or refunds take to arrive?',
        ],
      },
      { type: 'h2', text: 'Placements and internships' },
      {
        type: 'ul',
        items: [
          'How many students in your branch got a job or internship through the college last year?',
          'Does the placement cell help everyone, or mainly the top of the batch?',
          'Do students get time off for internships?',
        ],
      },
      { type: 'h2', text: 'The one question to end with' },
      {
        type: 'p',
        text: 'Ask: "If you were choosing again, would you pick this college?" The pause before the answer often tells you as much as the answer itself.',
      },
      { type: 'h2', text: 'Where to find students to ask' },
      {
        type: 'ul',
        items: [
          "The Alumni tab on the college's LinkedIn page, filtered by your branch and recent years.",
          'A campus visit on a working day, outside the admission office.',
          'The questions section on the college\'s page here, where current students and alumni answer applicants anonymously.',
          'Student reviews, which cover many of these questions already. Read several and look for patterns.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-choose-an-engineering-branch',
    title: 'How to Choose an Engineering Branch: CSE, ECE, Mechanical and More',
    description:
      'What the main engineering branches involve, how to choose between them, and when the branch should matter more than the college.',
    updatedAt: '2026-11-17',
    relatedColleges: [],
    blocks: [
      {
        type: 'p',
        text: 'Your branch decides what you study for four years and shapes your first job. Many students pick it from cutoff ranks and what relatives say is in demand. A little time spent on what each branch actually involves makes the choice easier and much less likely to be regretted.',
      },
      { type: 'h2', text: 'What the main branches involve' },
      {
        type: 'ul',
        items: [
          'Computer Science (CSE): programming, algorithms, systems and software. Most of the work happens at a computer.',
          'Electronics and Communication (ECE): circuits, signals, communication systems and embedded hardware, with a fair amount of programming too.',
          'Electrical (EE): power systems, machines, control and electronics.',
          'Mechanical: design, manufacturing, thermodynamics and machines. A broad branch that connects to many industries.',
          'Civil: structures, construction, transport and water. Closely linked to infrastructure and government projects.',
          'Chemical: processes that turn raw materials into products, used in industries such as energy, pharmaceuticals and materials.',
          'Newer programs, such as AI and Data Science, are often specialised versions of computer science. Check how much of the curriculum overlaps with core CSE.',
        ],
      },
      { type: 'h2', text: 'Questions that help you decide' },
      {
        type: 'ol',
        items: [
          'Which school subjects did you enjoy, rather than just score well in? Physics-heavy branches feel very different from programming-heavy ones.',
          'Do you like building physical things, working with circuits, or writing code? Try a free introductory course in each before deciding.',
          'What kind of work do you picture yourself doing? Talk to two or three people working in that field.',
          'How easy is it to switch? Many students in other branches move into software through minors, electives or self-study, while moving into core engineering roles from CSE is less common.',
        ],
      },
      { type: 'h2', text: 'Branch or college?' },
      {
        type: 'p',
        text: 'The usual dilemma is a branch you want at a less famous college, against a branch you are unsure about at a better-known one. If you are confident about your interest, the branch usually matters more. If you are not, a stronger college with flexible branch-change and minor policies keeps more doors open. Check those policies for the specific college before you decide.',
      },
      { type: 'h2', text: 'Check the program, not just the branch name' },
      {
        type: 'ul',
        items: [
          'The curriculum and electives of that branch at that college',
          'The branch-wise placement report, including the median and the kinds of roles offered',
          'Labs, project work and internship opportunities',
          'What current students of that branch say in reviews',
        ],
      },
    ],
  },
  {
    slug: 'nirf-ranking-explained',
    title: 'NIRF Ranking Meaning: Full Form, Parameters & How to Use It',
    description:
      'NIRF full form: National Institutional Ranking Framework. What the ranking means, its five parameters, what an NIRF ID is, and what the rank won\x27t tell you.',
    updatedAt: '2026-12-04',
    relatedColleges: [],
    blocks: [
      {
        type: 'p',
        text: "The National Institutional Ranking Framework (NIRF) is the Ministry of Education's annual ranking of Indian higher education institutions. It is the most widely quoted ranking in India, and also one of the most misunderstood.",
      },
      { type: 'h2', text: 'NIRF full form and meaning, in short' },
      {
        type: 'ul',
        items: [
          'Full form: National Institutional Ranking Framework.',
          "Run by: the Ministry of Education, Government of India, which publishes the rankings every year.",
          'What a rank means: how an institution scored on five parameters compared with other institutions that chose to take part, in that category (such as engineering or management).',
          'What it does not mean: that a college outside the list is poor, or that every program at a top-ranked institution is strong.',
        ],
      },
      { type: 'h2', text: 'NIRF ranking kya hai? (in short)' },
      {
        type: 'p',
        text: 'NIRF (National Institutional Ranking Framework) Ministry of Education ki saalana ranking hai. Isme colleges ko teaching, research, graduation outcomes (placement aur higher studies), outreach aur perception par score kiya jata hai. Rank poore institution ki hoti hai, aapke branch ki nahi, aur participation voluntary hai, isliye kai acche colleges list mein nahi hote. College chunte waqt sirf rank nahi, NIRF par publish hua data aur current students ke reviews bhi dekhein.',
      },
      { type: 'h2', text: 'What NIRF measures' },
      {
        type: 'p',
        text: 'NIRF scores participating institutions on five broad parameters:',
      },
      {
        type: 'ul',
        items: [
          'Teaching, learning and resources, including faculty strength and student numbers',
          'Research and professional practice, including publications and patents',
          'Graduation outcomes, including placements, higher studies and median salary',
          'Outreach and inclusivity, including regional and gender diversity',
          'Perception, based on surveys of employers, academics and others',
        ],
      },
      {
        type: 'p',
        text: 'Rankings are published separately by category, such as overall, university, engineering, management, medical and law.',
      },
      { type: 'h2', text: 'What does an NIRF ID or code mean?' },
      {
        type: 'p',
        text: 'Every institution that takes part in NIRF gets an ID that starts with "IR", short for India Rankings, followed by letters for the kind of institution and a serial number (for example IR-E-U-0456). The ID is not a rank. It is a registration number you can use on nirfindia.org to find the data that college submitted: student strength, median salary of graduates, PhD numbers and more. Colleges sometimes print it on brochures; a college quoting an NIRF ID is only saying it took part, not that it ranked well.',
      },
      { type: 'h2', text: 'What the rank does not tell you' },
      {
        type: 'ul',
        items: [
          'Participation is voluntary, so many colleges, including some good ones, do not appear at all.',
          'Research carries a lot of weight. A research-heavy institute can outrank a college that is better at teaching undergraduates.',
          'The rank covers the whole institution, not the branch or program you will join.',
          'It says little about daily life: hostels, safety, the administration or how students are treated.',
        ],
      },
      { type: 'h2', text: 'Use the data, not just the rank' },
      {
        type: 'p',
        text: "Every participating institution's submitted data is published alongside the rankings. It is often more useful than the rank itself:",
      },
      {
        type: 'ol',
        items: [
          'Open the data sheet for each college you are considering.',
          'Compare the number of graduates placed or going to higher studies, and the median salary, for the program level you are applying to.',
          'Look at faculty numbers relative to student numbers.',
          "Cross-check these figures with the college's own placement claims. Large gaps are worth asking about.",
        ],
      },
      { type: 'h2', text: 'What to combine NIRF with' },
      {
        type: 'ul',
        items: [
          'Approval of the exact program by the relevant regulator',
          'The branch-wise placement report from the college',
          'NAAC accreditation and its validity date',
          'What current students say about teaching, hostels and the administration',
        ],
      },
    ],
  },
  {
    slug: 'iiits-in-india',
    title: 'IIIT Full Form, Meaning & How Many IIITs Are in India',
    description:
      'IIIT full form and meaning, and how many IIITs India has: 25 government IIITs in JoSAA 2025 (5 central, 20 PPP), plus state and deemed ones.',
    updatedAt: '2026-12-04',
    relatedColleges: [
      'international-institute-of-information-technology-hyderabad',
      'indraprastha-institute-of-information-technology-delhi',
      'international-institute-of-information-technology-bangalore',
      'indian-institute-of-information-technology-allahabad',
      'abv-indian-institute-of-information-technology-and-management-gwalior',
      'indian-institute-of-information-technology-guwahati',
    ],
    blocks: [
      {
        type: 'p',
        text: 'IIIT stands for Indian Institute of Information Technology (some use "International"). The name is shared by institutes that are funded, governed and admitted to in quite different ways, so two IIITs can be very different places. This guide explains the types, how you get into each, and what to check before choosing one.',
      },
      { type: 'h2', text: 'IIIT in short' },
      {
        type: 'ul',
        items: [
          'Full form: Indian (or International) Institute of Information Technology.',
          'Focus: mainly computer science, electronics and communication, and related fields such as data science and AI.',
          'Admission: most IIITs admit B.Tech students through JEE Main and JoSAA; a few run their own admissions.',
          'Types: centrally funded, public-private partnership (PPP), state, and deemed universities.',
        ],
      },
      { type: 'h2', text: 'How many IIITs are there in India?' },
      {
        type: 'p',
        text: 'In JoSAA 2025 counselling there were 25 IIITs set up by the Ministry of Education: 5 fully government-funded and 20 run as public-private partnerships (PPP). JoSAA also listed the Diu campus of IIIT Vadodara and two state IIITs, IIIT Naya Raipur and IIIT Bhubaneswar. On top of these, several well-known IIITs run their own admissions and are not in JoSAA, such as IIIT Hyderabad, IIIT Delhi and IIIT Bangalore.',
      },
      {
        type: 'ul',
        items: [
          'Centrally funded (5): IIIT Allahabad, ABV-IIITM Gwalior, IIITDM Jabalpur, IIITDM Kancheepuram, IIITDM Kurnool.',
          'PPP (20): Agartala, Bhagalpur, Bhopal, Dharwad, Guwahati, Kalyani, Kota, Kottayam, Lucknow, Manipur (Senapati), Nagpur, Pune, Raichur, Ranchi, Sonepat, Sri City, Surat, Tiruchirappalli, Una, Vadodara.',
          'State IIITs in JoSAA: IIIT Naya Raipur, IIIT Bhubaneswar.',
          'Own admissions (not in JoSAA): IIIT Hyderabad, IIIT Delhi, IIIT Bangalore and others.',
        ],
      },
      { type: 'h2', text: 'IIIT kya hota hai? (in short)' },
      {
        type: 'p',
        text: 'IIIT ka full form Indian (ya International) Institute of Information Technology hai. Ye mainly computer science, electronics aur IT ke courses padhate hain. Kuch IIIT central government ke hain, zyada tar public-private partnership (PPP) mein chalte hain, aur kuch state ya deemed universities hain. Zyada tar IIIT mein admission JEE Main aur JoSAA se hota hai, lekin IIIT Hyderabad, IIIT-Delhi aur IIIT Bangalore jaise institute apna alag process chalate hain. Har IIIT alag hai, isliye naam se nahi, program, faculty, campus aur placement report dekh kar chunein.',
      },
      { type: 'h2', text: 'Centrally funded IIITs' },
      {
        type: 'p',
        text: 'These are set up and fully funded by the Ministry of Education and are Institutions of National Importance. They are among the older and better-established IIITs. Examples include IIIT Allahabad (Prayagraj), ABV-IIITM Gwalior, and the IIITDMs (Institutes of Information Technology, Design and Manufacturing) at Jabalpur, Kancheepuram and Kurnool. Admission is through JEE Main and JoSAA.',
      },
      { type: 'h2', text: 'PPP IIITs' },
      {
        type: 'p',
        text: 'Most IIITs belong to this group. Each was set up jointly by the central government, a state government and industry partners, and they are also Institutions of National Importance. There are about twenty, including IIIT Guwahati, Vadodara, Kota, Tiruchirappalli, Lucknow, Dharwad, Kottayam, Pune, Nagpur, Sri City, Kalyani, Sonepat, Una, Ranchi and Bhopal. Admission is through JEE Main and JoSAA. Many are relatively new, so some still operate from temporary campuses or have only a few graduating batches, and fees are usually higher than at NITs.',
      },
      { type: 'h2', text: 'State and deemed IIITs' },
      {
        type: 'p',
        text: 'Some IIITs were set up by state governments or are deemed universities, and several of these are among the most sought-after for computer science:',
      },
      {
        type: 'ul',
        items: [
          'IIIT Hyderabad, a deemed university with a strong research focus, which runs its own admission routes.',
          'IIIT-Delhi (Indraprastha Institute of Information Technology), a state university of the Delhi government, which admits through JEE Main scores via the Delhi counselling process.',
          'IIIT Bangalore, a deemed university best known for its integrated and postgraduate programmes, with its own admission process.',
          'Other state IIITs, such as IIIT Bhubaneswar, admit through their state or their own processes.',
        ],
      },
      {
        type: 'p',
        text: 'Because the routes change from year to year, always check the admission page of the exact IIIT you are considering.',
      },
      { type: 'h2', text: 'Is an IIIT good?' },
      {
        type: 'p',
        text: 'It depends on which one. The established IIITs have strong reputations in computer science and good recruiter relationships. A newer PPP IIIT may still be building its campus, faculty and placement network, and that is fine for some students and a risk for others. Judge each IIIT on its own record rather than the name.',
      },
      { type: 'h2', text: 'How to judge a specific IIIT' },
      {
        type: 'ol',
        items: [
          'Check whether it runs from its own permanent campus, and how many batches have graduated.',
          'Look at the faculty: how many permanent faculty members there are for your branch, and where they studied.',
          'Read the branch-wise placement report, including the median package and how many students were placed, not just the highest package.',
          'Work out the full cost: tuition, hostel and mess for all four years. PPP and state IIITs can cost noticeably more than NITs.',
          'Ask current students about teaching, hostels, internships and the administration. Reviews from verified students are the quickest way to hear this.',
        ],
      },
      { type: 'h2', text: 'IIIT vs NIT vs IIT' },
      {
        type: 'p',
        text: 'If you are deciding between an IIIT and an NIT or IIT, our IIT vs NIT vs IIIT guide compares admission, branches, fees and who each type suits, with a direct answer on which is better for computer science.',
      },
    ],
  },
];

export function guideSummaries() {
  return GUIDES.map(({ slug, title, description, updatedAt }) => ({ slug, title, description, updatedAt }));
}

export function findGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
