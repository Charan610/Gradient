import { z } from 'zod';

// ==============================================================================
// DSA LEARN VERSIONED MANIFEST & CURRICULUM CONTRACT
// Specification: /Users/charan/Downloads/Gradient_DSA_Learn_Prompt.md (§2–§7)
// ==============================================================================

export const DSA_LEARN_MANIFEST_VERSION = '2026.12.dsa-learn.v1' as const;

export const DsaPhaseIdSchema = z.enum([
  'welcome',
  '0',
  '0.5',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
]);
export type DsaPhaseId = z.infer<typeof DsaPhaseIdSchema>;

export const DsaCodeLanguageSchema = z.enum([
  'java',
  'cpp',
  'python',
  'csharp',
  'go',
  'javascript',
  'typescript',
]);
export type DsaCodeLanguage = z.infer<typeof DsaCodeLanguageSchema>;

export const DSA_CODE_LANGUAGE_LABELS: Record<DsaCodeLanguage, string> = {
  java: 'Java',
  cpp: 'C++',
  python: 'Python',
  csharp: 'C#',
  go: 'Go',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
};

export const MediaRightsStatusSchema = z.enum([
  'verified_public_youtube_embed',
  'verified_related_youtube_embed',
  'external_only_no_permission',
  'original_local_asset',
  'unavailable_gap',
]);
export type MediaRightsStatus = z.infer<typeof MediaRightsStatusSchema>;

export const MediaAvailabilitySchema = z.enum([
  'playable_embed',
  'external_link_only',
  'local_offline_asset',
  'missing_gap',
]);
export type MediaAvailability = z.infer<typeof MediaAvailabilitySchema>;

export const MediaAssetTypeSchema = z.enum([
  'video',
  'audio',
  'diagram',
  'animation',
  'downloadable',
]);
export type MediaAssetType = z.infer<typeof MediaAssetTypeSchema>;

export const DsaLearnMediaRecordSchema = z.object({
  id: z.string().min(1),
  chapterNumber: z.number().int().min(0).max(43),
  lessonSlug: z.string().min(1),
  markerSlot: z.string().min(1).nullable(), // '01.1'..'43.3' for the 32 required markers
  parentId: z.string().min(1),
  position: z.number().int().min(0),
  type: MediaAssetTypeSchema,
  title: z.string().min(1),
  optional: z.boolean(),
  priority: z.enum(['core', 'recommended', 'optional']),
  creator: z.string().min(1),
  durationSeconds: z.number().int().positive().optional(),
  sourceUrl: z.string().url().optional(),
  embedUrl: z.string().url().optional(),
  youtubeId: z.string().regex(/^[a-zA-Z0-9_-]{11}$/).optional(),
  sha256: z.string().optional(),
  bytes: z.number().int().nonnegative().optional(),
  mimeType: z.string().optional(),
  rightsStatus: MediaRightsStatusSchema,
  storageLocation: z.enum(['youtube_embed', 'external_origin', 'local_bundle', 'indexeddb_cache', 'none']),
  verificationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  availability: MediaAvailabilitySchema,
  offlineEligible: z.boolean(),
  notes: z.string().optional(),
});
export type DsaLearnMediaRecord = z.infer<typeof DsaLearnMediaRecordSchema>;

export const DsaLearnExerciseSchema = z.object({
  id: z.string().min(1),
  source: z.enum(['algomaster-300', 'gradient-original']),
  providerKey: z.string().min(1).optional(),
  title: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  subgroup: z.string().min(1),
  chapterNumber: z.number().int().min(0).max(43),
  url: z.string().url().optional(),
  summary: z.string().min(1),
  hint: z.string().optional(),
  expectedComplexity: z.string().optional(),
  workedApproach: z.string().optional(),
  isStretch: z.boolean().optional(),
  starterCode: z.record(DsaCodeLanguageSchema, z.string()).optional(),
});
export type DsaLearnExercise = z.infer<typeof DsaLearnExerciseSchema>;

export const DsaLearnSectionSchema = z.object({
  id: z.string().min(1),
  numberLabel: z.string().min(1),
  heading: z.string().min(1),
  paragraphs: z.array(z.string().min(1)).min(1),
  bullets: z.array(z.string().min(1)).optional(),
  callouts: z
    .array(
      z.object({
        kind: z.enum(['tip', 'intuition', 'warning', 'invariant']),
        title: z.string().min(1),
        body: z.string().min(1),
      })
    )
    .optional(),
  table: z
    .object({
      headers: z.array(z.string()),
      rows: z.array(z.array(z.string())),
    })
    .optional(),
  workedTrace: z
    .object({
      title: z.string().min(1),
      input: z.string().min(1),
      steps: z.array(
        z.object({
          step: z.number().int().min(0),
          state: z.string().min(1),
          note: z.string().min(1),
        })
      ),
    })
    .optional(),
  codeBlocks: z
    .record(
      DsaCodeLanguageSchema,
      z.object({
        code: z.string().min(1),
        filename: z.string().optional(),
        note: z.string().optional(),
      })
    )
    .optional(),
  diagramId: z.string().optional(),
  labPresetId: z.string().optional(),
});
export type DsaLearnSection = z.infer<typeof DsaLearnSectionSchema>;

export const DsaLearnRecallQuestionSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  hint: z.string().optional(),
  answer: z.string().min(1),
  explanation: z.string().min(1),
});
export type DsaLearnRecallQuestion = z.infer<typeof DsaLearnRecallQuestionSchema>;

export const DsaLearnInterviewPromptSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  prompt: z.string().min(1),
  timeMinutes: z.number().int().positive(),
  rubric: z.array(z.string().min(1)).min(1),
  sampleStrongResponse: z.string().min(1),
  commonPitfalls: z.array(z.string().min(1)).min(1),
});
export type DsaLearnInterviewPrompt = z.infer<typeof DsaLearnInterviewPromptSchema>;

export const DsaLearnExerciseGroupSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  conceptTag: z.string().min(1),
  description: z.string().min(1),
  exercises: z.array(DsaLearnExerciseSchema),
});
export type DsaLearnExerciseGroup = z.infer<typeof DsaLearnExerciseGroupSchema>;

export const DsaLanguageRefresherTrackSchema = z.object({
  id: DsaCodeLanguageSchema,
  label: z.string().min(1),
  summary: z.string().min(1),
  syntaxNotes: z.array(z.string().min(1)).min(1),
  collectionsCheatSheet: z.array(z.string().min(1)).min(1),
  code: z.string().min(1),
  complexityNote: z.string().min(1),
});
export type DsaLanguageRefresherTrack = z.infer<typeof DsaLanguageRefresherTrackSchema>;

export const DsaLearnLessonSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  chapterNumber: z.number().int().min(0).max(43),
  phaseId: DsaPhaseIdSchema,
  orderInChapter: z.number().int().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  type: z.enum(['roadmap', 'concept', 'pattern', 'language_hub', 'practice_path', 'interview']),
  priority: z.enum(['core', 'recommended', 'optional']),
  optional: z.boolean(),
  readingMinutes: z.number().int().positive(),
  lastUpdated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  officialRefUrl: z.string().url(),
  videoIds: z.array(z.string()),
  diagramIds: z.array(z.string()),
  labId: z.string().optional(),
  languageOptions: z.array(DsaLanguageRefresherTrackSchema).optional(),
  sections: z.array(DsaLearnSectionSchema).min(1),
  recallQuestions: z.array(DsaLearnRecallQuestionSchema),
  revisionPoints: z.array(z.string().min(1)),
  exerciseGroups: z.array(DsaLearnExerciseGroupSchema),
  interviewPrompts: z.array(DsaLearnInterviewPromptSchema).optional(),
});
export type DsaLearnLesson = z.infer<typeof DsaLearnLessonSchema>;

export interface DsaLearnPhaseMeta {
  id: DsaPhaseId;
  sortOrder: number;
  label: string;
  title: string;
  description: string;
  optional: boolean;
  chapterNumbers: readonly number[];
}

export interface DsaLearnChapterMeta {
  number: number;
  code: string;
  slug: string;
  phaseId: DsaPhaseId;
  title: string;
  summary: string;
  optional: boolean;
  priority: 'core' | 'recommended' | 'optional';
  targetExerciseCount: number;
  videoMarkerCount: number;
  linkedPatternId?: string;
  lessonSlugs: readonly string[];
}

export const CHAPTER_TARGET_EXERCISE_COUNTS: Readonly<Record<number, number>> = Object.freeze({
  2: 3,
  5: 65,
  6: 23,
  7: 22,
  8: 4,
  9: 23,
  10: 22,
  11: 14,
  12: 9,
  13: 24,
  14: 5,
  15: 10,
  16: 8,
  17: 26,
  18: 40,
  19: 16,
  20: 19,
  21: 6,
  22: 67,
  23: 14,
  24: 21,
  25: 15,
  26: 16,
  27: 18,
  28: 24,
  29: 35,
  30: 4,
  31: 13,
  32: 9,
  33: 4,
  34: 6,
  35: 10,
  36: 14,
  37: 8,
  38: 18,
  39: 16,
  40: 6,
  41: 7,
  42: 4,
});

export const CHAPTER_VIDEO_MARKER_COUNTS: Readonly<Record<number, number>> = Object.freeze({
  1: 3,
  2: 4,
  3: 2,
  6: 1,
  7: 1,
  9: 1,
  10: 1,
  11: 1,
  12: 1,
  13: 1,
  15: 1,
  16: 1,
  17: 1,
  18: 1,
  19: 1,
  22: 2,
  23: 1,
  24: 1,
  28: 3,
  29: 1,
  43: 3,
});
