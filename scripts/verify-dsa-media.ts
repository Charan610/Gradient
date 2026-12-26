import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  ALL_ORDERED_LESSON_SLUGS,
  getChapterByLessonSlug,
} from '../src/lib/dsa-learn/course-structure';
import { DSA_LEARN_DIAGRAMS } from '../src/lib/dsa-learn/diagrams';
import {
  CHAPTER_VIDEO_MARKER_COUNTS,
  DsaLearnMediaRecordSchema,
} from '../src/lib/dsa-learn/manifest-schema';
import {
  DSA_LEARN_MEDIA_MANIFEST,
  getAllRequiredVideoMarkers,
  getMediaSummaryCounts,
} from '../src/lib/dsa-learn/media-manifest';

const ROOT_DIR = process.cwd();
const DIAGRAMS_PUBLIC_DIR = path.join(ROOT_DIR, 'public', 'dsa-learn', 'diagrams');

interface VerificationReport {
  ok: boolean;
  summary: ReturnType<typeof getMediaSummaryCounts>;
  verifiedDiagramFiles: number;
  failures: string[];
}

function validateSvgFile(filePath: string): {
  ok: boolean;
  bytes: number;
  sha256: string;
  errors: string[];
} {
  const errors: string[] = [];
  if (!existsSync(filePath)) {
    return { ok: false, bytes: 0, sha256: '', errors: [`Missing file: ${filePath}`] };
  }
  const buf = readFileSync(filePath);
  const text = buf.toString('utf8');
  const sha256 = createHash('sha256').update(buf).digest('hex');

  const trimmed = text.trim();
  if (!trimmed.startsWith('<?xml') && !trimmed.startsWith('<svg')) {
    errors.push(`${path.basename(filePath)}: does not begin with <?xml or <svg`);
  }
  if (!/<svg\b[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(trimmed)) {
    errors.push(`${path.basename(filePath)}: missing SVG root xmlns`);
  }
  if (!/<svg\b[^>]*viewBox="\d+\s+\d+\s+\d+\s+\d+"/.test(trimmed)) {
    errors.push(`${path.basename(filePath)}: missing explicit numeric viewBox`);
  }
  if (!trimmed.endsWith('</svg>')) {
    errors.push(`${path.basename(filePath)}: missing closing </svg>`);
  }
  if (!/<title\b[^>]*>/.test(trimmed) || !/<desc\b[^>]*>/.test(trimmed)) {
    errors.push(`${path.basename(filePath)}: missing accessible <title> or <desc>`);
  }
  if (/<script\b/i.test(trimmed)) {
    errors.push(`${path.basename(filePath)}: forbidden <script> element`);
  }
  if (/\bon(?:load|error|click|mouseover)\s*=/i.test(trimmed)) {
    errors.push(`${path.basename(filePath)}: forbidden inline event handler`);
  }
  if (/javascript:/i.test(trimmed)) {
    errors.push(`${path.basename(filePath)}: forbidden javascript: URI`);
  }
  if (/(?:xlink:)?href\s*=\s*["']\s*https?:/i.test(trimmed)) {
    errors.push(`${path.basename(filePath)}: forbidden external http/https href inside local SVG`);
  }

  return { ok: errors.length === 0, bytes: buf.byteLength, sha256, errors };
}

function runVerification(): VerificationReport {
  const failures: string[] = [];
  const validLessonSlugs = new Set<string>(ALL_ORDERED_LESSON_SLUGS);

  // 1. Validate schema & uniqueness across manifest
  const seenIds = new Set<string>();
  const seenMarkerSlots = new Set<string>();
  const markerCountByChapter = new Map<number, number>();

  for (const record of DSA_LEARN_MEDIA_MANIFEST) {
    const parsed = DsaLearnMediaRecordSchema.safeParse(record);
    if (!parsed.success) {
      failures.push(`Schema validation failed for '${record.id}': ${parsed.error.issues[0]?.message}`);
    }
    if (seenIds.has(record.id)) {
      failures.push(`Duplicate media record ID: '${record.id}'`);
    }
    seenIds.add(record.id);

    if (!validLessonSlugs.has(record.lessonSlug)) {
      failures.push(`Media record '${record.id}' references unknown lessonSlug '${record.lessonSlug}'`);
    } else {
      const ch = getChapterByLessonSlug(record.lessonSlug);
      if (!ch || ch.number !== record.chapterNumber) {
        failures.push(
          `Media record '${record.id}' chapterNumber ${record.chapterNumber} disagrees with lesson '${record.lessonSlug}' (chapter ${ch?.number})`
        );
      }
    }

    if (record.markerSlot !== null) {
      if (seenMarkerSlots.has(record.markerSlot)) {
        failures.push(`Duplicate markerSlot '${record.markerSlot}'`);
      }
      seenMarkerSlots.add(record.markerSlot);
      markerCountByChapter.set(
        record.chapterNumber,
        (markerCountByChapter.get(record.chapterNumber) ?? 0) + 1
      );
    }

    if (record.availability === 'playable_embed') {
      if (!record.youtubeId || !record.embedUrl?.startsWith('https://www.youtube-nocookie.com/embed/')) {
        failures.push(`Playable embed '${record.id}' must use privacy-enhanced youtube-nocookie.com embedUrl`);
      }
      if (record.offlineEligible) {
        failures.push(`Playable embed '${record.id}' must have offlineEligible: false`);
      }
      if (record.storageLocation !== 'youtube_embed') {
        failures.push(`Playable embed '${record.id}' must have storageLocation: 'youtube_embed'`);
      }
    }

    if (record.availability === 'external_link_only') {
      if (record.offlineEligible) {
        failures.push(`External link record '${record.id}' must have offlineEligible: false`);
      }
      if (record.storageLocation !== 'external_origin' || record.rightsStatus !== 'external_only_no_permission') {
        failures.push(`External link record '${record.id}' has inconsistent rights/storage metadata`);
      }
      if (!record.sourceUrl?.startsWith('https://algomaster.io/learn/dsa/')) {
        failures.push(`External link record '${record.id}' must point to official algomaster.io sourceUrl`);
      }
      if (!record.notes?.trim()) {
        failures.push(`External link record '${record.id}' must explain licensing/embedding status in notes`);
      }
    }
  }

  // 2. Verify all 32 required video markers match CHAPTER_VIDEO_MARKER_COUNTS
  const markers = getAllRequiredVideoMarkers();
  const expectedTotalMarkers = Object.values(CHAPTER_VIDEO_MARKER_COUNTS).reduce((a, b) => a + b, 0);
  if (markers.length !== expectedTotalMarkers) {
    failures.push(`Expected ${expectedTotalMarkers} required video markers, found ${markers.length}`);
  }
  for (const [chStr, expectedCount] of Object.entries(CHAPTER_VIDEO_MARKER_COUNTS)) {
    const chNum = Number(chStr);
    const actualCount = markerCountByChapter.get(chNum) ?? 0;
    if (actualCount !== expectedCount) {
      failures.push(`Chapter ${chNum}: expected ${expectedCount} markers, got ${actualCount}`);
    }
  }

  // 3. Verify local SVG files on disk match diagrams.ts & manifest records
  const diagramIds = new Set<string>();
  const diagramPaths = new Set<string>();
  const diskFiles = existsSync(DIAGRAMS_PUBLIC_DIR)
    ? readdirSync(DIAGRAMS_PUBLIC_DIR).filter(name => name.endsWith('.svg')).sort()
    : [];

  for (const diagram of DSA_LEARN_DIAGRAMS) {
    if (diagramIds.has(diagram.id)) {
      failures.push(`Duplicate diagram ID: '${diagram.id}'`);
    }
    diagramIds.add(diagram.id);

    if (diagramPaths.has(diagram.svgPath)) {
      failures.push(`Duplicate diagram svgPath: '${diagram.svgPath}'`);
    }
    diagramPaths.add(diagram.svgPath);

    if (!diagram.svgPath.startsWith('/dsa-learn/diagrams/') || !diagram.svgPath.endsWith('.svg')) {
      failures.push(`Invalid svgPath '${diagram.svgPath}' for '${diagram.id}'`);
    }

    const diskPath = path.join(ROOT_DIR, 'public', diagram.svgPath.replace(/^\//, ''));
    const check = validateSvgFile(diskPath);
    if (!check.ok) {
      failures.push(...check.errors);
    } else {
      if (check.bytes !== diagram.bytes) {
        failures.push(
          `Byte size mismatch for '${diagram.id}': manifest=${diagram.bytes}, disk=${check.bytes}`
        );
      }
      if (check.sha256 !== diagram.sha256) {
        failures.push(
          `SHA-256 mismatch for '${diagram.id}': manifest=${diagram.sha256}, disk=${check.sha256}`
        );
      }
    }

    const manifestRec = DSA_LEARN_MEDIA_MANIFEST.find(r => r.id === diagram.id);
    if (!manifestRec) {
      failures.push(`Diagram '${diagram.id}' is missing from DSA_LEARN_MEDIA_MANIFEST`);
    } else {
      if (!manifestRec.offlineEligible || manifestRec.availability !== 'local_offline_asset') {
        failures.push(`Diagram '${diagram.id}' must be offlineEligible and local_offline_asset`);
      }
      if (manifestRec.sha256 !== diagram.sha256 || manifestRec.bytes !== diagram.bytes) {
        failures.push(`Manifest metadata mismatch for diagram '${diagram.id}'`);
      }
    }
  }

  for (const filename of diskFiles) {
    const publicPath = `/dsa-learn/diagrams/${filename}`;
    if (!diagramPaths.has(publicPath)) {
      failures.push(`Unregistered SVG diagram on disk: '${publicPath}'`);
    }
  }

  const summary = getMediaSummaryCounts();
  return {
    ok: failures.length === 0,
    summary,
    verifiedDiagramFiles: diskFiles.length,
    failures,
  };
}

const report = runVerification();
console.log('# DSA Learn Media Verification Report\n');
console.log(`- Status: ${report.ok ? 'PASS' : 'FAIL'}`);
console.log(`- Total manifest records: ${report.summary.totalRecords}`);
console.log(`- Required video markers: ${report.summary.requiredMarkers} (32 expected)`);
console.log(`- Playable YouTube embeds: ${report.summary.playableEmbedVideos} (${report.summary.playableMarkerVideos} markers + ${report.summary.supplementalVideos} supplemental)`);
console.log(`- External-only video markers: ${report.summary.externalOnlyVideos}`);
console.log(`- Local SVG diagrams verified on disk: ${report.verifiedDiagramFiles} (${report.summary.localDiagrams} manifested)`);
console.log(`- Missing gaps: ${report.summary.missingGaps}\n`);
console.log('```json');
console.log(JSON.stringify(report, null, 2));
console.log('```');

if (!report.ok) {
  process.exitCode = 1;
}
