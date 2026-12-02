export type EventState = 'before' | 'live' | 'ended';

export type WarningLevel =
  | 'normal' // > 6 hours: green accents
  | 'yellow' // < 6 hours: golden-yellow accents
  | 'orange' // < 1 hour: orange accents
  | 'red' // < 10 minutes: red accents
  | 'critical' // <= 60 seconds: pulsating red border
  | 'final'; // <= 10 seconds: enlarged digits + optional beep

export type EnvironmentPhase =
  | 'early_morning'
  | 'morning'
  | 'afternoon'
  | 'evening'
  | 'night';

export interface PartnerLogoSlot {
  id: string;
  label: string;
  sublabel: string;
}

export interface ItineraryItem {
  id: string;
  time: string;
  title: string;
  startISO: string;
  endISO: string;
  icon: 'chest' | 'grass' | 'flag' | 'pickaxe' | 'trophy';
}

export interface HackathonConfig {
  event: {
    name: string;
    year: string;
    subtitle: string;
    tagline: string;
    dates: string;
    venue: string;
    category: string;
    partnerLogos: PartnerLogoSlot[];
  };
  itinerary: {
    day1: ItineraryItem[];
    day2: ItineraryItem[];
  };
  schedule: {
    timezone: string;
    utcOffset: string;
    startTimeISO: string;
    endTimeISO: string;
    totalDurationMs: number;
  };
  copy: {
    beforeHeading: string;
    liveHeading: string;
    liveBadge: string;
    endedHeading: string;
    endedSubheading: string;
  };
  warnings: {
    yellowThresholdMs: number;
    orangeThresholdMs: number;
    redThresholdMs: number;
    criticalThresholdMs: number;
    finalThresholdMs: number;
  };
  ui: {
    controlsAutoHideMs: number;
    xpBarSegments: number;
    audioEnabledByDefault: boolean;
  };
}

export const HACKATHON_CONFIG: HackathonConfig = {
  event: {
    name: 'SUSTAIN-IQ',
    year: '2026',
    subtitle: 'NATIONAL LEVEL 24-HOUR HACKATHON',
    tagline: 'MINE IDEAS. CRAFT THE FUTURE.',
    dates: '03–04 December 2026',
    venue: 'Sports Complex, VVCE',
    category: '24 Hours • Offline',
    partnerLogos: [
      { id: 'host', label: 'VVCE', sublabel: 'HOST' },
      { id: 'event', label: 'SUSTAIN-IQ', sublabel: 'OFFICIAL' },
      { id: 'partner-1', label: 'PARTNER', sublabel: 'LOGO 01' },
      { id: 'partner-2', label: 'SPONSOR', sublabel: 'LOGO 02' },
    ],
  },
  itinerary: {
    day1: [
      {
        id: 'd1-1',
        time: '08:00 AM – 09:15 AM',
        title: 'Registration & Check-in',
        startISO: '2026-12-03T08:00:00+05:30',
        endISO: '2026-12-03T09:15:00+05:30',
        icon: 'chest',
      },
      {
        id: 'd1-2',
        time: '09:30 AM – 10:00 AM',
        title: 'Inauguration Ceremony',
        startISO: '2026-12-03T09:30:00+05:30',
        endISO: '2026-12-03T10:00:00+05:30',
        icon: 'grass',
      },
      {
        id: 'd1-3',
        time: '10:00 AM – 10:15 AM',
        title: 'Hackathon Briefing',
        startISO: '2026-12-03T10:00:00+05:30',
        endISO: '2026-12-03T10:15:00+05:30',
        icon: 'chest',
      },
      {
        id: 'd1-4',
        time: '10:15 AM',
        title: 'Hackathon Commencement',
        startISO: '2026-12-03T10:15:00+05:30',
        endISO: '2026-12-03T10:15:00+05:30',
        icon: 'flag',
      },
      {
        id: 'd1-5',
        time: '10:15 AM – 11:30 AM',
        title: 'Problem Understanding, Definition & Ideation Phase',
        startISO: '2026-12-03T10:15:00+05:30',
        endISO: '2026-12-03T11:30:00+05:30',
        icon: 'pickaxe',
      },
      {
        id: 'd1-6',
        time: '11:30 AM – 01:30 PM',
        title: 'Mentoring Round 1 – Problem Definition & Ideation',
        startISO: '2026-12-03T11:30:00+05:30',
        endISO: '2026-12-03T13:30:00+05:30',
        icon: 'grass',
      },
      {
        id: 'd1-7',
        time: '01:30 PM – 02:30 PM',
        title: 'Lunch Break',
        startISO: '2026-12-03T13:30:00+05:30',
        endISO: '2026-12-03T14:30:00+05:30',
        icon: 'chest',
      },
      {
        id: 'd1-8',
        time: '02:30 PM – 04:00 PM',
        title: 'Ideation Phase',
        startISO: '2026-12-03T14:30:00+05:30',
        endISO: '2026-12-03T16:00:00+05:30',
        icon: 'pickaxe',
      },
      {
        id: 'd1-9',
        time: '04:00 PM – 04:20 PM',
        title: 'Snacks Break',
        startISO: '2026-12-03T16:00:00+05:30',
        endISO: '2026-12-03T16:20:00+05:30',
        icon: 'chest',
      },
      {
        id: 'd1-10',
        time: '04:20 PM – 06:30 PM',
        title: 'Evaluation Round 1',
        startISO: '2026-12-03T16:20:00+05:30',
        endISO: '2026-12-03T18:30:00+05:30',
        icon: 'flag',
      },
      {
        id: 'd1-11',
        time: '06:00 PM – 08:00 PM',
        title: 'Building Phase',
        startISO: '2026-12-03T18:00:00+05:30',
        endISO: '2026-12-03T20:00:00+05:30',
        icon: 'pickaxe',
      },
      {
        id: 'd1-12',
        time: '08:00 PM – 09:00 PM',
        title: 'Dinner Break',
        startISO: '2026-12-03T20:00:00+05:30',
        endISO: '2026-12-03T21:00:00+05:30',
        icon: 'chest',
      },
      {
        id: 'd1-13',
        time: '09:30 PM – 11:30 PM',
        title: 'Mentoring Round 2',
        startISO: '2026-12-03T21:30:00+05:30',
        endISO: '2026-12-03T23:30:00+05:30',
        icon: 'grass',
      },
      {
        id: 'd1-14',
        time: '11:30 PM – 08:00 AM',
        title: 'Open Mentoring, Prototype Development & PPT Preparation',
        startISO: '2026-12-03T23:30:00+05:30',
        endISO: '2026-12-04T08:00:00+05:30',
        icon: 'pickaxe',
      },
    ],
    day2: [
      {
        id: 'd2-1',
        time: '12:30 AM',
        title: 'Icebreaker Activity 1',
        startISO: '2026-12-04T00:30:00+05:30',
        endISO: '2026-12-04T01:00:00+05:30',
        icon: 'grass',
      },
      {
        id: 'd2-2',
        time: '01:00 AM',
        title: 'Midnight Snacks',
        startISO: '2026-12-04T01:00:00+05:30',
        endISO: '2026-12-04T01:30:00+05:30',
        icon: 'chest',
      },
      {
        id: 'd2-3',
        time: '05:30 AM',
        title: 'Icebreaker Activity 2',
        startISO: '2026-12-04T05:30:00+05:30',
        endISO: '2026-12-04T06:00:00+05:30',
        icon: 'grass',
      },
      {
        id: 'd2-4',
        time: '08:00 AM – 09:00 AM',
        title: 'Breakfast Break',
        startISO: '2026-12-04T08:00:00+05:30',
        endISO: '2026-12-04T09:00:00+05:30',
        icon: 'chest',
      },
      {
        id: 'd2-5',
        time: '09:30 AM – 11:00 AM',
        title: 'Final Prototype Development & Presentation Preparation',
        startISO: '2026-12-04T09:30:00+05:30',
        endISO: '2026-12-04T11:00:00+05:30',
        icon: 'pickaxe',
      },
      {
        id: 'd2-6',
        time: '11:00 AM – 11:35 AM',
        title: 'Finalization',
        startISO: '2026-12-04T11:00:00+05:30',
        endISO: '2026-12-04T11:35:00+05:30',
        icon: 'flag',
      },
      {
        id: 'd2-7',
        time: '11:15 AM – 11:30 AM',
        title: 'Valedictory Ceremony & Prize Distribution',
        startISO: '2026-12-04T11:15:00+05:30',
        endISO: '2026-12-04T11:30:00+05:30',
        icon: 'trophy',
      },
    ],
  },
  schedule: {
    timezone: 'Asia/Kolkata',
    utcOffset: '+05:30',
    startTimeISO: '2026-12-03T10:30:00+05:30',
    endTimeISO: '2026-12-04T10:30:00+05:30',
    totalDurationMs: 24 * 60 * 60 * 1000,
  },
  copy: {
    beforeHeading: 'HACKATHON BEGINS IN',
    liveHeading: 'TIME REMAINING',
    liveBadge: 'HACKATHON LIVE',
    endedHeading: "TIME'S UP!",
    endedSubheading: 'EVERY INNOVATION CHANGES THE FUTURE.',
  },
  warnings: {
    yellowThresholdMs: 6 * 60 * 60 * 1000, // < 6 hours
    orangeThresholdMs: 60 * 60 * 1000, // < 1 hour
    redThresholdMs: 10 * 60 * 1000, // < 10 minutes
    criticalThresholdMs: 60 * 1000, // <= 60 seconds
    finalThresholdMs: 10 * 1000, // <= 10 seconds
  },
  ui: {
    controlsAutoHideMs: 5000,
    xpBarSegments: 24,
    audioEnabledByDefault: false,
  },
};
