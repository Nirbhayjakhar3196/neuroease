import type {
  ActionMapWithRequirements,
  Course,
  LibraryItem,
  Task,
} from "@neuroease/contracts";
export type ThemeName = "focus" | "clean" | "dark" | "system" | "high_contrast";

// Converts the old saved value "light" so existing localStorage data doesn't break
export function normaliseTheme(value: string | undefined): ThemeName {
  if (value === "light") return "clean";
  if (["focus", "clean", "dark", "system", "high_contrast"].includes(value ?? "")) {
    return value as ThemeName;
  }
  return "focus";
}

// Simple UI preferences extending the reading & interface settings from the blueprint
export interface UserPreferences {
  theme: ThemeName;
  interfaceTextSize: "standard" | "large" | "extra_large";
  reduceMotion: boolean;
  fontFamily: string;
  fontSize: number;
  letterSpacing: number;
  wordSpacing: number;
  lineHeight: number;
  textAlignment: "left" | "center" | "justify";
  readingWidth: "narrow" | "medium" | "wide";
  readingBg: string;
  readingTextColor: string;
  rulerEnabled: boolean;
  focusModeEnabled: boolean;
  ttsEnabled: boolean;
  speechRate: number;
  aiSimplificationEnabled: boolean;
  aiExplanationsEnabled: boolean;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "focus",
  interfaceTextSize: "standard",
  reduceMotion: false,
  fontFamily: "DM Sans",
  fontSize: 17,
  letterSpacing: 0,
  wordSpacing: 0,
  lineHeight: 1.5,
  textAlignment: "left",
  readingWidth: "medium",
  readingBg: "#fffaf0",
  readingTextColor: "#303a34",
  rulerEnabled: false,
  focusModeEnabled: false,
  ttsEnabled: true,
  speechRate: 0.92,
  aiSimplificationEnabled: true,
  aiExplanationsEnabled: true,
};

const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";

export const INITIAL_COURSES: Course[] = [
  {
    id: "10000000-0000-4000-8000-000000000001",
    userId: DEMO_USER_ID,
    title: "Environmental Studies",
    description: "Energy systems, sustainability and policy reports",
    createdAt: "2026-11-20T09:00:00.000Z",
    updatedAt: "2026-11-20T09:00:00.000Z",
  },
  {
    id: "10000000-0000-4000-8000-000000000002",
    userId: DEMO_USER_ID,
    title: "Academic Writing",
    description: "Research essays, reflections and citations",
    createdAt: "2026-11-21T09:00:00.000Z",
    updatedAt: "2026-11-21T09:00:00.000Z",
  },
];

export const INITIAL_ACTIONMAPS: ActionMapWithRequirements[] = [
  {
    id: "20000000-0000-4000-8000-000000000001",
    userId: DEMO_USER_ID,
    courseId: INITIAL_COURSES[0].id,
    title: "Renewable Energy Report",
    originalText:
      "Prepare a report comparing at least two renewable-energy technologies. Include a cost analysis, an environmental impact assessment, at least five peer-reviewed sources published from 2020 onward, and a recommendation supported by evidence.",
    sourceUrl: null,
    status: "in_review",
    createdAt: "2026-11-28T10:00:00.000Z",
    updatedAt: "2026-11-28T10:00:00.000Z",
    requirements: [
      {
        id: "30000000-0000-4000-8000-000000000001",
        actionmapId: "20000000-0000-4000-8000-000000000001",
        description: "Compare at least two renewable-energy technologies",
        sourceQuote: "comparing at least two renewable-energy technologies",
        type: "quantity",
        deadline: null,
        quantity: 2,
        unit: "technologies",
        condition: null,
        ambiguity: null,
        mandatory: true, dependencies: [], confidence: 1, reviewStatus: "accepted",
        createdAt: "2026-11-28T10:00:00.000Z",
        updatedAt: "2026-11-28T10:00:00.000Z",
      },
      {
        id: "30000000-0000-4000-8000-000000000002",
        actionmapId: "20000000-0000-4000-8000-000000000001",
        description: "Include a cost analysis",
        sourceQuote: "Include a cost analysis",
        type: "deliverable",
        deadline: null,
        quantity: null,
        unit: null,
        condition: null,
        ambiguity: null,
        mandatory: true, dependencies: [], confidence: 1, reviewStatus: "pending_review",
        createdAt: "2026-11-28T10:00:00.000Z",
        updatedAt: "2026-11-28T10:00:00.000Z",
      },
      {
        id: "30000000-0000-4000-8000-000000000003",
        actionmapId: "20000000-0000-4000-8000-000000000001",
        description: "Assess environmental impact",
        sourceQuote: "an environmental impact assessment",
        type: "deliverable",
        deadline: null,
        quantity: null,
        unit: null,
        condition: null,
        ambiguity: null,
        mandatory: true, dependencies: [], confidence: 1, reviewStatus: "pending_review",
        createdAt: "2026-11-28T10:00:00.000Z",
        updatedAt: "2026-11-28T10:00:00.000Z",
      },
      {
        id: "30000000-0000-4000-8000-000000000004",
        actionmapId: "20000000-0000-4000-8000-000000000001",
        description: "Use at least five peer-reviewed sources from 2020 onward",
        sourceQuote: "at least five peer-reviewed sources published from 2020 onward",
        type: "quantity",
        deadline: null,
        quantity: 5,
        unit: "sources",
        condition: "Peer-reviewed, published from 2020 onward",
        ambiguity: null,
        mandatory: true, dependencies: [], confidence: 1, reviewStatus: "pending_review",
        createdAt: "2026-11-28T10:00:00.000Z",
        updatedAt: "2026-11-28T10:00:00.000Z",
      },
      {
        id: "30000000-0000-4000-8000-000000000005",
        actionmapId: "20000000-0000-4000-8000-000000000001",
        description: "Make an evidence-supported recommendation",
        sourceQuote: "a recommendation supported by evidence",
        type: "deliverable",
        deadline: null,
        quantity: null,
        unit: null,
        condition: null,
        ambiguity: {
          isAmbiguous: true,
          reason: "Word count and submission deadline are not stated in this brief.",
          clarificationQuestion: "Check your course page for due date and target length.",
        },
        mandatory: true, dependencies: [], confidence: 1, reviewStatus: "pending_review",
        createdAt: "2026-11-28T10:00:00.000Z",
        updatedAt: "2026-11-28T10:00:00.000Z",
      },
    ],
  },
  {
    id: "20000000-0000-4000-8000-000000000002",
    userId: DEMO_USER_ID,
    courseId: INITIAL_COURSES[1].id,
    title: "Research Reflection",
    originalText:
      "Write a short reflection on how you evaluated two academic sources for reliability. Submit by next Friday.",
    sourceUrl: null,
    status: "confirmed",
    createdAt: "2026-11-30T10:00:00.000Z",
    updatedAt: "2026-11-30T10:00:00.000Z",
    requirements: [
      {
        id: "30000000-0000-4000-8000-000000000006",
        actionmapId: "20000000-0000-4000-8000-000000000002",
        description: "Reflect on how you evaluated two academic sources",
        sourceQuote: "evaluated two academic sources for reliability",
        type: "deliverable",
        deadline: null,
        quantity: 2,
        unit: "sources",
        condition: null,
        ambiguity: null,
        mandatory: true, dependencies: [], confidence: 1, reviewStatus: "accepted",
        createdAt: "2026-11-30T10:00:00.000Z",
        updatedAt: "2026-11-30T10:00:00.000Z",
      },
      {
        id: "30000000-0000-4000-8000-000000000007",
        actionmapId: "20000000-0000-4000-8000-000000000002",
        description: "Confirm exact due date (brief says 'next Friday')",
        sourceQuote: "Submit by next Friday.",
        type: "deadline",
        deadline: null,
        quantity: null,
        unit: null,
        condition: null,
        ambiguity: {
          isAmbiguous: true,
          reason: "'Next Friday' is relative and no calendar date was invented.",
          clarificationQuestion: "Confirm the exact calendar deadline on your syllabus.",
        },
        mandatory: true, dependencies: [], confidence: 1, reviewStatus: "accepted",
        createdAt: "2026-11-30T10:00:00.000Z",
        updatedAt: "2026-11-30T10:00:00.000Z",
      },
    ],
  },
  {
    id: "20000000-0000-4000-8000-000000000003",
    userId: DEMO_USER_ID,
    courseId: INITIAL_COURSES[0].id,
    title: "Climate Policy Summary",
    originalText:
      "Summarise two national clean-energy policies and explain one barrier to adoption using peer-reviewed evidence.",
    sourceUrl: null,
    status: "in_review",
    createdAt: "2026-12-01T09:00:00.000Z",
    updatedAt: "2026-12-01T09:00:00.000Z",
    requirements: [
      {
        id: "30000000-0000-4000-8000-000000000008",
        actionmapId: "20000000-0000-4000-8000-000000000003",
        description: "Summarise two national clean-energy policies",
        sourceQuote: "Summarise two national clean-energy policies",
        type: "quantity",
        deadline: null,
        quantity: 2,
        unit: "policies",
        condition: null,
        ambiguity: null,
        mandatory: true, dependencies: [], confidence: 1, reviewStatus: "accepted",
        createdAt: "2026-12-01T09:00:00.000Z",
        updatedAt: "2026-12-01T09:00:00.000Z",
      },
      {
        id: "30000000-0000-4000-8000-000000000009",
        actionmapId: "20000000-0000-4000-8000-000000000003",
        description: "Explain one barrier to adoption with evidence",
        sourceQuote: "explain one barrier to adoption using peer-reviewed evidence",
        type: "deliverable",
        deadline: null,
        quantity: 1,
        unit: "barrier",
        condition: null,
        ambiguity: null,
        mandatory: true, dependencies: [], confidence: 1, reviewStatus: "pending_review",
        createdAt: "2026-12-01T09:00:00.000Z",
        updatedAt: "2026-12-01T09:00:00.000Z",
      },
    ],
  },
];

export const INITIAL_TASKS: Task[] = [
  {
    id: "40000000-0000-4000-8000-000000000001",
    userId: DEMO_USER_ID,
    courseId: INITIAL_COURSES[0].id,
    actionmapId: INITIAL_ACTIONMAPS[0].id,
    requirementId: INITIAL_ACTIONMAPS[0].requirements[0].id,
    title: "Choose two renewable-energy technologies to compare",
    description: "Solar PV and offshore wind",
    dueDate: null,
    status: "completed",
    createdAt: "2026-11-28T11:00:00.000Z",
    updatedAt: "2026-11-28T11:00:00.000Z",
  },
  {
    id: "40000000-0000-4000-8000-000000000002",
    userId: DEMO_USER_ID,
    courseId: INITIAL_COURSES[0].id,
    actionmapId: INITIAL_ACTIONMAPS[0].id,
    requirementId: INITIAL_ACTIONMAPS[0].requirements[3].id,
    title: "Find five peer-reviewed sources published from 2020 onward",
    description: null,
    dueDate: null,
    status: "pending",
    createdAt: "2026-11-28T11:05:00.000Z",
    updatedAt: "2026-11-28T11:05:00.000Z",
  },
  {
    id: "40000000-0000-4000-8000-000000000003",
    userId: DEMO_USER_ID,
    courseId: INITIAL_COURSES[0].id,
    actionmapId: INITIAL_ACTIONMAPS[0].id,
    requirementId: INITIAL_ACTIONMAPS[0].requirements[1].id,
    title: "Draft the cost comparison section",
    description: null,
    dueDate: null,
    status: "pending",
    createdAt: "2026-11-28T11:10:00.000Z",
    updatedAt: "2026-11-28T11:10:00.000Z",
  },
  {
    id: "40000000-0000-4000-8000-000000000004",
    userId: DEMO_USER_ID,
    courseId: INITIAL_COURSES[0].id,
    actionmapId: INITIAL_ACTIONMAPS[0].id,
    requirementId: INITIAL_ACTIONMAPS[0].requirements[2].id,
    title: "Prepare environmental impact notes",
    description: null,
    dueDate: null,
    status: "pending",
    createdAt: "2026-11-28T11:15:00.000Z",
    updatedAt: "2026-11-28T11:15:00.000Z",
  },
  {
    id: "40000000-0000-4000-8000-000000000005",
    userId: DEMO_USER_ID,
    courseId: INITIAL_COURSES[0].id,
    actionmapId: INITIAL_ACTIONMAPS[0].id,
    requirementId: INITIAL_ACTIONMAPS[0].requirements[4].id,
    title: "Write an evidence-based recommendation",
    description: null,
    dueDate: null,
    status: "pending",
    createdAt: "2026-11-28T11:20:00.000Z",
    updatedAt: "2026-11-28T11:20:00.000Z",
  },
  {
    id: "40000000-0000-4000-8000-000000000006",
    userId: DEMO_USER_ID,
    courseId: INITIAL_COURSES[1].id,
    actionmapId: INITIAL_ACTIONMAPS[1].id,
    requirementId: INITIAL_ACTIONMAPS[1].requirements[0].id,
    title: "Select and evaluate two reliable academic sources",
    description: null,
    dueDate: null,
    status: "completed",
    createdAt: "2026-11-30T11:00:00.000Z",
    updatedAt: "2026-11-30T11:00:00.000Z",
  },
  {
    id: "40000000-0000-4000-8000-000000000007",
    userId: DEMO_USER_ID,
    courseId: INITIAL_COURSES[1].id,
    actionmapId: INITIAL_ACTIONMAPS[1].id,
    requirementId: INITIAL_ACTIONMAPS[1].requirements[1].id,
    title: "Confirm submission date and polish reflection draft",
    description: null,
    dueDate: null,
    status: "completed",
    createdAt: "2026-11-30T11:30:00.000Z",
    updatedAt: "2026-11-30T11:30:00.000Z",
  },
  {
    id: "40000000-0000-4000-8000-000000000008",
    userId: DEMO_USER_ID,
    courseId: INITIAL_COURSES[0].id,
    actionmapId: INITIAL_ACTIONMAPS[2].id,
    requirementId: INITIAL_ACTIONMAPS[2].requirements[0].id,
    title: "Compare two clean-energy policies",
    description: null,
    dueDate: null,
    status: "pending",
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "40000000-0000-4000-8000-000000000009",
    userId: DEMO_USER_ID,
    courseId: INITIAL_COURSES[0].id,
    actionmapId: INITIAL_ACTIONMAPS[2].id,
    requirementId: INITIAL_ACTIONMAPS[2].requirements[1].id,
    title: "Outline adoption barrier with one citation",
    description: null,
    dueDate: null,
    status: "pending",
    createdAt: "2026-12-01T10:15:00.000Z",
    updatedAt: "2026-12-01T10:15:00.000Z",
  },
];

export const INITIAL_LIBRARY: LibraryItem[] = [
  {
    id: "50000000-0000-4000-8000-000000000001",
    userId: DEMO_USER_ID,
    itemType: "explanation",
    title: "Photosynthesis, simply",
    originalContent:
      "Photosynthesis converts light energy into chemical energy stored in organic molecules.",
    processedContent: "Plants use energy from sunlight to make and store food.",
    sourceUrl: "https://en.wikipedia.org/wiki/Photosynthesis",
    createdAt: "2026-11-27T12:00:00.000Z",
  },
  {
    id: "50000000-0000-4000-8000-000000000002",
    userId: DEMO_USER_ID,
    itemType: "vocabulary",
    title: "Words to keep",
    originalContent:
      "Academic terms from assignment briefs: evidence, evaluate, compare, assess, recommendation.",
    processedContent:
      "Evaluate: judge quality using reasons. Assess: examine carefully to measure impact or value.",
    sourceUrl: null,
    createdAt: "2026-11-28T12:00:00.000Z",
  },
  {
    id: "50000000-0000-4000-8000-000000000003",
    userId: DEMO_USER_ID,
    itemType: "simplified_text",
    title: "Solar energy overview",
    originalContent:
      "Photovoltaic cells absorb photons from solar radiation, liberating electrons to generate direct current electricity.",
    processedContent:
      "Solar panels take in sunlight and release tiny particles called electrons to make electricity.",
    sourceUrl: "https://www.energy.gov/eere/solar/how-does-solar-work",
    createdAt: "2026-11-29T12:00:00.000Z",
  },
  {
    id: "50000000-0000-4000-8000-000000000004",
    userId: DEMO_USER_ID,
    itemType: "academic_material",
    title: "Research reminders",
    originalContent:
      "Checklist for sources: check publication year (2020+), peer-review journal status, and relevance to cost or environmental impact.",
    processedContent: null,
    sourceUrl: null,
    createdAt: "2026-11-30T12:00:00.000Z",
  },
];

