/**
 * HeritageLens — Museum Configuration & Simulation Constants
 * All schedules, pricing, and capacities represent simulated prototype data.
 */
window.HL_CONFIG = {
  appName: 'HeritageLens',
  subtitle: 'Regional Museum & Cultural Artifact Virtual Guide',
  tagline: 'Discover the Past. Experience the Heritage.',
  version: '1.1.0',
  author: 'Sathvik B H',
  apiBaseUrl: 'https://heritagelens-api.heritagelens-bh.workers.dev',
  localApiBaseUrl: 'http://127.0.0.1:8787',
  disclaimer: 'Demonstration Prototype: HeritageLens is a student web engineering case study. Schedules, ticket capacities, prices, and booking confirmations are simulated locally in your browser.',

  // Simulated Museum Hours & Closure
  openingHours: {
    days: 'Tuesday – Sunday',
    hours: '9:00 AM – 5:00 PM',
    closedDayIndex: 1, // Monday (0 = Sunday, 1 = Monday)
    closedDayLabel: 'Mondays & Simulated Maintenance Holidays'
  },

  // Timed Entry Slots (Simulated capacity per date stored in LocalStorage)
  timeSlots: [
    { id: 'slot-0900', label: '9:00 AM – 10:30 AM', capacity: 40 },
    { id: 'slot-1030', label: '10:30 AM – 12:00 PM', capacity: 40 },
    { id: 'slot-1200', label: '12:00 PM – 1:30 PM', capacity: 40 },
    { id: 'slot-1400', label: '2:00 PM – 3:30 PM', capacity: 40 },
    { id: 'slot-1530', label: '3:30 PM – 5:00 PM', capacity: 40 }
  ],

  // Demonstration Ticket Categories (INR)
  ticketCategories: [
    { id: 'adult', label: 'Adult', price: 100, note: 'Ages 18–59' },
    { id: 'student', label: 'Student', price: 50, note: 'Valid student ID (demo)' },
    { id: 'child', label: 'Child', price: 30, note: 'Ages 5–17 (under 5 free)' },
    { id: 'senior', label: 'Senior Citizen', price: 60, note: 'Ages 60+' }
  ],

  maxVisitorsPerBooking: 10,

  // Achievement Badges
  badges: [
    {
      id: 'heritage-explorer',
      title: 'Heritage Explorer',
      description: 'Viewed 5 or more detailed artifacts in the gallery or virtual museum.',
      icon: 'compass',
      requirementText: 'View 5 artifacts'
    },
    {
      id: 'artifact-collector',
      title: 'Artifact Collector',
      description: 'Bookmarked 3 or more artifacts into My Collection.',
      icon: 'bookmark',
      requirementText: 'Save 3 artifacts'
    },
    {
      id: 'museum-enthusiast',
      title: 'Museum Enthusiast',
      description: 'Completed a simulated museum visit booking or entered the 3D Virtual Museum.',
      icon: 'ticket',
      requirementText: 'Book a ticket or tour 3D Museum'
    },
    {
      id: 'history-scholar',
      title: 'History Scholar',
      description: 'Scored 70% or higher in any Heritage Quiz session.',
      icon: 'award',
      requirementText: 'Score ≥ 70% on Heritage Quiz'
    },
    {
      id: 'karnataka-expert',
      title: 'Karnataka Heritage Expert',
      description: 'Scored 80% or higher on a Karnataka History, Hoysala, or Vijayanagara quiz.',
      icon: 'crown',
      requirementText: 'Score ≥ 80% on Karnataka topic'
    },
    {
      id: 'dynasty-master',
      title: 'Dynasty Master',
      description: 'Completed 3 or more Heritage Quiz sessions with high accuracy.',
      icon: 'sparkles',
      requirementText: 'Complete 3 quizzes'
    }
  ]
};
