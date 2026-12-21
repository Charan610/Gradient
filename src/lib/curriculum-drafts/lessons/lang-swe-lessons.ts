import type {
  ApplicableVariants,
  CurriculumLesson,
  CurriculumModule,
  CurriculumTask,
  OriginalExercise,
  RecallPrompt,
  ResourceAssignment,
  TaskKind,
} from '../../curriculum/schema';

// ==============================================================================
// DRAFT GUIDED LESSONS: JAVA FOUNDATIONS, SHARED C++/JAVA DEPTH, DEBUGGING & GIT
// Exclusive standalone draft module bundle (no runtime imports, no DB writes).
//
// Compatibility note:
// - Structurally compatible with `CurriculumModule`, `CurriculumLesson`, and
//   `CurriculumTask` from `src/lib/curriculum/schema.ts`.
// - Every `resourceId` matches an exact verbatim `id` in
//   `src/lib/curriculum-drafts/verified-resources.ts` (free / account_free
//   primary sources; AlgoMaster Java freemium links appear strictly as optional
//   secondary tasks with free Dev.java / Oracle JDK fallbacks).
// - Every `problemId` matches an exact verbatim `canonicalKey` in
//   `src/lib/curriculum-drafts/problem-catalog.ts` (Weeks 1-5).
// - All prose, exercises, verification checks, and recall prompts are original.
// ==============================================================================

export interface DraftLessonModuleBundle {
  readonly bundleId: 'draft.lang-swe';
  readonly version: '1.0.0';
  readonly generatedAt: '2026-12-20';
  readonly trackScope: readonly ('cpp' | 'java')[];
  readonly modules: readonly CurriculumModule[];
  readonly lessons: readonly CurriculumLesson[];
  readonly tasks: readonly CurriculumTask[];
  readonly referencedResourceIds: readonly string[];
  readonly referencedProblemIds: readonly string[];
}

interface DraftTaskSeed {
  slug: string;
  kind: TaskKind;
  title: string;
  durationMinutes: number;
  required: boolean;
  resourceRefs?: ResourceAssignment[];
  problemRefs?: string[];
  instructions: string;
  observableCriteria: string;
  applicableVariants?: ApplicableVariants;
}

interface DraftLessonSeed {
  id: string;
  moduleId: string;
  title: string;
  objective: string;
  objectiveIds: string[];
  resourceAssignments: ResourceAssignment[];
  originalExercise: OriginalExercise;
  recallPrompts: RecallPrompt[];
  evidenceCriteria: string[];
  applicableVariants?: ApplicableVariants;
  tasks: DraftTaskSeed[];
}

function buildLesson(seed: DraftLessonSeed): {
  lesson: CurriculumLesson;
  tasks: CurriculumTask[];
} {
  const baseSlug = seed.id.replace(/^les\./, '');
  const tasks: CurriculumTask[] = seed.tasks.map((task, idx) => ({
    id: `tsk.${baseSlug}.${task.slug}`,
    lessonId: seed.id,
    moduleId: seed.moduleId,
    order: idx + 1,
    kind: task.kind,
    title: task.title,
    durationMinutes: task.durationMinutes,
    required: task.required,
    resourceRefs: task.resourceRefs ?? [],
    problemRefs: task.problemRefs ?? [],
    instructions: task.instructions,
    observableCriteria: task.observableCriteria,
    applicableVariants: task.applicableVariants ?? seed.applicableVariants,
  }));

  const estimatedMinutes = tasks
    .filter(task => task.required)
    .reduce((sum, task) => sum + task.durationMinutes, 0);
  const optionalMinutes = tasks
    .filter(task => !task.required)
    .reduce((sum, task) => sum + task.durationMinutes, 0);

  const lesson: CurriculumLesson = {
    id: seed.id,
    moduleId: seed.moduleId,
    title: seed.title,
    objective: seed.objective,
    objectiveIds: seed.objectiveIds,
    taskIds: tasks.map(task => task.id),
    estimatedMinutes,
    optionalMinutes,
    resourceAssignments: seed.resourceAssignments,
    originalExercise: seed.originalExercise,
    recallPrompts: seed.recallPrompts,
    evidenceCriteria: seed.evidenceCriteria,
    applicableVariants: seed.applicableVariants,
    isLegacyAdapter: false,
    isOutlineOnly: false,
  };

  return { lesson, tasks };
}

function javaOptionalSecondary(
  resourceId: string,
  exactSection: string,
  purpose: string,
  durationMinutes = 10
): DraftTaskSeed {
  return {
    slug: 'alt-guide',
    kind: 'learn',
    title: 'Optional secondary walkthrough (AlgoMaster Java)',
    durationMinutes,
    required: false,
    resourceRefs: [
      {
        resourceId,
        exactSection,
        purpose,
        noteWhatToSkip: 'Skip any paid video or extra tier prompts; free Dev.java covers every requirement.',
        variant: 'java',
      },
    ],
    instructions:
      'Optionally skim this alternate explanation only if you want a second framing after finishing the primary Dev.java reading.',
    observableCriteria: 'Skipped cleanly or summarized in one line comparing it to the Dev.java explanation.',
  };
}

const JAVA_ONLY: ApplicableVariants = { languages: ['java'] };
const CPP_AND_JAVA: ApplicableVariants = { languages: ['cpp', 'java'] };

// ==============================================================================
// 1. JAVA FOUNDATIONS TRACK (mod.lang.foundations.java: 14 guided + readiness)
// ==============================================================================

const JAVA_FOUNDATIONS_SEEDS: DraftLessonSeed[] = [
  // Lesson 1 — obj.lang.program-execution
  {
    id: 'les.lang.java.jdk-bytecode',
    moduleId: 'mod.lang.foundations.java',
    title: 'JDK Setup, javac Bytecode & the JVM',
    objective: 'Compile Java source into bytecode and run it on the JVM from the command line.',
    objectiveIds: ['obj.lang.program-execution'],
    applicableVariants: JAVA_ONLY,
    resourceAssignments: [
      {
        resourceId: 'res-devjava-getting-started',
        exactSection: 'Getting Started',
        purpose: 'Install a current JDK, inspect javac/java versions, and run a minimal class.',
        variant: 'java',
      },
      {
        resourceId: 'res-mit-shell',
        exactSection: 'Course Overview + Shell',
        purpose: 'Navigate folders and run compiler commands cleanly from a terminal.',
      },
    ],
    originalExercise: {
      prompt:
        'Create a clean practice folder containing Greeter.java with a public class Greeter printing your chosen learning track. Compile it with javac Greeter.java, list the folder to locate Greeter.class, and execute java Greeter. Run java -version and javac -version first to confirm matching major versions.',
      checks:
        'javac exits with status 0 and produces Greeter.class; java Greeter prints the exact greeting without .class; moving the folder and running java -cp <folder> Greeter still succeeds.',
      hint: 'Pass the class name (Greeter), not the filename (Greeter.java or Greeter.class), to the java launcher.',
    },
    recallPrompts: [
      {
        prompt: 'What file does javac emit, and what executes that file?',
        answer: 'javac compiles .java source into platform-neutral .class bytecode, and the JVM (launched by java) loads and executes that bytecode.',
      },
      {
        prompt: 'Why is running javac -version alongside java -version worth checking on a new machine?',
        answer: 'Multiple JDK/JRE installs can leave PATH pointing javac and java at different major versions, causing class-file version mismatch errors at runtime.',
      },
    ],
    evidenceCriteria: [
      'Captures matching java -version and javac -version output.',
      'Compiles and runs Greeter from the terminal without an IDE run button.',
      'Explains source -> bytecode -> JVM execution without notes.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Read Dev.java Getting Started',
        durationMinutes: 15,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-devjava-getting-started',
            exactSection: 'Getting Started',
            purpose: 'Understand JDK installation, javac compilation, and running the JVM.',
            variant: 'java',
          },
        ],
        instructions: 'Read the JDK setup and first-program steps on Dev.java and verify javac/java are on your terminal PATH.',
        observableCriteria: 'Both java -version and javac -version print the same major JDK release.',
      },
      javaOptionalSecondary(
        'res-am-java-setup',
        'Setup',
        'Optional secondary walkthrough for local JDK setup.',
        10
      ),
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Diagram the Java compilation and execution pipeline',
        durationMinutes: 8,
        required: true,
        instructions: 'Write a 4-line note distinguishing .java source, javac, .class bytecode, and the JVM class loader/runtime.',
        observableCriteria: 'Correctly places compile-time syntax checks before bytecode generation and runtime checks inside the JVM.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Compile and run Greeter.java from terminal',
        durationMinutes: 12,
        required: true,
        instructions: 'Write Greeter.java in a blank editor, compile with javac Greeter.java, inspect Greeter.class, and run java Greeter plus java -cp <dir> Greeter.',
        observableCriteria: 'Both invocations print the expected line with exit status 0.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Reproduce a classpath lookup check',
        durationMinutes: 7,
        required: true,
        instructions: 'Run java Greeter from the parent directory without -cp to observe the class-not-found failure, then fix the invocation using -cp.',
        observableCriteria: 'Explains why missing classpath fails at launch rather than during compilation.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Active recall on bytecode and classpath',
        durationMinutes: 5,
        required: true,
        instructions: 'Answer both recall prompts aloud or in notes before checking the reference answers.',
        observableCriteria: 'Accurately explains .class bytecode and PATH version mismatches.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Log one environment command cheat-sheet line',
        durationMinutes: 3,
        required: true,
        instructions: 'Record your exact JDK version and compile/run commands so every later lesson starts smoothly.',
        observableCriteria: 'One reproducible two-command template saved in your study notes.',
      },
    ],
  },

  // Lesson 2 — obj.lang.program-execution
  {
    id: 'les.lang.java.entry-errors',
    moduleId: 'mod.lang.foundations.java',
    title: 'Program Structure, main, Class-Name Rules & Error Categories',
    objective: 'Distinguish compile-time syntax errors, entry-point/class-name errors, and runtime exceptions.',
    objectiveIds: ['obj.lang.program-execution'],
    applicableVariants: JAVA_ONLY,
    resourceAssignments: [
      {
        resourceId: 'res-devjava-getting-started',
        exactSection: 'Getting Started',
        purpose: 'Review public class naming and main method signature conventions.',
        variant: 'java',
      },
      {
        resourceId: 'res-devjava-lang-basics',
        exactSection: 'Language Basics',
        purpose: 'Survey statements, blocks, and Java file organization.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Start from a working Banner.java program with public static void main(String[] args). Deliberately trigger three separate failures one at a time: (1) drop a semicolon, (2) rename the public class without renaming the file, and (3) divide 10 by a runtime integer parsed from args[0] when args[0] is "0". Save the first error line of each, then fix all three.',
      checks:
        'Failure 1 and 2 stop inside javac before any .class file runs; failure 3 compiles cleanly and throws ArithmeticException at runtime. Final program exits 0 for "2" and prints a clear error for "0" or missing args.',
      hint: 'Check the exact file name, line number, and stage (javac vs java) reported at the top of each error.',
    },
    recallPrompts: [
      {
        prompt: 'Why must a public top-level class name match its .java filename exactly (including case)?',
        answer: 'The Java compiler and source-lookup conventions map public top-level types directly to <ClassName>.java, rejecting mismatches at compile time.',
      },
      {
        prompt: 'Which stage fails on division by zero from a runtime argument: javac or the JVM?',
        answer: 'The JVM fails at runtime with ArithmeticException because the divisor value is unknown during compilation.',
      },
    ],
    evidenceCriteria: [
      'Classifies syntax, class/filename mismatch, and runtime arithmetic failures accurately.',
      'Rebuilds and runs the fixed Banner.java with valid, zero, and missing argument cases.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Review Java program structure and entry-point rules',
        durationMinutes: 12,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-devjava-getting-started',
            exactSection: 'Getting Started',
            purpose: 'Verify class declarations, main signature, and basic execution.',
            variant: 'java',
          },
          {
            resourceId: 'res-devjava-lang-basics',
            exactSection: 'Language Basics',
            purpose: 'Connect statements and brace blocks to compilation units.',
            variant: 'java',
          },
        ],
        instructions: 'Note every keyword in public static void main(String[] args) and check how braces delimit class and method bodies.',
        observableCriteria: 'Can identify which parts are checked by javac vs invoked by the JVM.',
      },
      javaOptionalSecondary(
        'res-am-java-first-program',
        'First Java Program',
        'Optional secondary read on main() and Hello World structure.',
        10
      ),
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Classify the three failure stages',
        durationMinutes: 8,
        required: true,
        instructions: 'Build a 3-row table mapping error type, tool that reports it (javac vs java), and whether .class bytecode is generated.',
        observableCriteria: 'Correctly separates compile-time diagnostics from runtime exceptions.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Trigger, log, and fix Banner.java defects',
        durationMinutes: 12,
        required: true,
        instructions: 'Write Banner.java, trigger each of the three faults individually, record the top diagnostic line, then restore and guard args length and zero divisor.',
        observableCriteria: 'Banner handles missing args, "0", and "2" cleanly with exit 0 after fixes.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Test a wrong-case filename or missing args[] signature',
        durationMinutes: 6,
        required: true,
        instructions: 'Run Banner with no arguments and with a non-zero integer; compare invoking java with missing main(String[]) to confirm it fails at launch.',
        observableCriteria: 'Identifies exact runtime failure messages and restores valid signature.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall class-name and runtime-stage rules',
        durationMinutes: 4,
        required: true,
        instructions: 'Close notes and explain why mismatched filenames fail earlier than ArithmeticException.',
        observableCriteria: 'Answers both recall prompts clearly without peeking.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Add a 3-step error triage checklist',
        durationMinutes: 3,
        required: true,
        instructions: 'Save a quick triage habit: read the tool name, read the first error line (not cascades), check line number and boundary input.',
        observableCriteria: 'Checklist recorded alongside JDK commands.',
      },
    ],
  },

  // Lesson 3 — obj.lang.variables-types-io
  {
    id: 'les.lang.java.primitives-casts',
    moduleId: 'mod.lang.foundations.java',
    title: 'Primitive Types, Initialization, Overflow & Explicit Casts',
    objective: 'Pick appropriate Java primitives, avoid integer division truncation, and prevent 32-bit overflow.',
    objectiveIds: ['obj.lang.variables-types-io'],
    applicableVariants: JAVA_ONLY,
    resourceAssignments: [
      {
        resourceId: 'res-devjava-variables',
        exactSection: 'Language Basics / Variables',
        purpose: 'Study int, long, double, char, boolean, defaults, and literals.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Write UnitMath.java with helper expressions converting Celsius to Fahrenheit using 9.0 / 5.0, computing the average of three ints as a double without integer truncation, and multiplying two ints up to 100_000 safely into a long before summing.',
      checks:
        '0 C -> 32.0 F, -40 C -> -40.0 F, 37 C -> 98.6 F. Average of (1, 2, 2) prints 1.666... rather than 1.0. Product 100_000L * 100_000 prints 10000000000 instead of overflowing int.',
      hint: 'Promote at least one operand to long or double before the multiplication or division executes, not after.',
    },
    recallPrompts: [
      {
        prompt: 'Why does double ratio = 5 / 2; store 2.0 instead of 2.5?',
        answer: 'Both literals are ints, so integer division computes 2 first; widening to double happens only during assignment afterward.',
      },
      {
        prompt: 'Why does long p = 100_000 * 100_000; still overflow before assigning to p?',
        answer: 'The multiplication uses two int operands and wraps in 32-bit signed arithmetic before the result is widened to long.',
      },
    ],
    evidenceCriteria: [
      'Demonstrates correct casting prior to division and multiplication.',
      'Passes negative, zero, fractional, and large-product checks.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Read Dev.java Variables and Primitive Types',
        durationMinutes: 15,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-devjava-variables',
            exactSection: 'Language Basics / Variables',
            purpose: 'Learn Java primitive ranges, literal suffixes (L, f), and naming rules.',
            variant: 'java',
          },
        ],
        instructions: 'Focus on byte/short/int/long bit widths, double precision, boolean vs numeric types, and mandatory local initialization.',
        observableCriteria: 'Lists exact ranges/purposes for int, long, double, char, and boolean.',
      },
      javaOptionalSecondary(
        'res-am-java-variables',
        'Variables & Data Types',
        'Optional alternate summary of Java variables and primitives.',
        10
      ),
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Predict evaluation types before assignment',
        durationMinutes: 8,
        required: true,
        instructions: 'Trace four expressions on paper: 5 / 2, 5.0 / 2, (double)(5 / 2), and 1_000_000 * 1_000_000 vs 1_000_000L * 1_000_000.',
        observableCriteria: 'Explains why widening happens after an operator unless an operand is already wider.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Build UnitMath.java conversion and overflow checks',
        durationMinutes: 12,
        required: true,
        instructions: 'Implement temperature conversion, 3-int floating-point mean, and safe 64-bit product calculations in UnitMath.java.',
        observableCriteria: 'Prints exact expected results for 0, -40, 37, (1, 2, 2), and 100_000 * 100_000.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Confirm compiler rejects uninitialized locals',
        durationMinutes: 5,
        required: true,
        instructions: 'Temporarily declare an uninitialized local int and try printing it; note javac refusal, then initialize explicitly.',
        observableCriteria: 'Contrasts Java local variable definite-assignment checks with default field values.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall division truncation and overflow traps',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts from memory without running code.',
        observableCriteria: 'Mentions operand type promotion before operator execution.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Document a numeric-safety rule card',
        durationMinutes: 3,
        required: true,
        instructions: 'Note when to reach for long (counts, sums, products > 2e9) and how to cast cleanly with (double) sum / count.',
        observableCriteria: 'Rule card saved and referenced for loop lessons.',
      },
    ],
  },

  // Lesson 4 — obj.lang.variables-types-io
  {
    id: 'les.lang.java.stdin-output',
    moduleId: 'mod.lang.foundations.java',
    title: 'Safe Console Input (Scanner / BufferedReader) & Formatting',
    objective: 'Read numbers and full text lines safely, handle leftover newlines, and reject malformed input cleanly.',
    objectiveIds: ['obj.lang.variables-types-io'],
    applicableVariants: JAVA_ONLY,
    resourceAssignments: [
      {
        resourceId: 'res-devjava-lang-basics',
        exactSection: 'Language Basics',
        purpose: 'Ground expressions and String concatenation alongside I/O formatting.',
        variant: 'java',
      },
      {
        resourceId: 'res-oracle-java-tutorials',
        exactSection: 'Tutorial index',
        purpose: 'Official Java reference for java.util.Scanner, System.out.printf, and I/O streams.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Build ProfilePrompt.java that reads an integer ID on line 1, a full multi-word label on line 2, and a decimal temperature on line 3 using Scanner. Validate tokens with hasNextInt()/hasNextDouble() or parse full lines cleanly with Integer.parseInt/Double.parseDouble inside a try/catch, and print formatted output with System.out.printf to 2 decimals.',
      checks:
        'Input "42\\nDesk Lamp\\n21.5" prints ID=42, label="Desk Lamp", temp=21.50 without skipping the label. Input "abc" prints a friendly validation error and exits cleanly with non-zero status.',
      hint: 'Either read every line via nextLine() and parse it, or consume the trailing newline right after nextInt().',
    },
    recallPrompts: [
      {
        prompt: 'Why does calling scanner.nextLine() immediately after scanner.nextInt() often return an empty string?',
        answer: 'nextInt() reads only the numeric token and leaves the line terminator in the buffer; nextLine() consumes that leftover terminator immediately.',
      },
      {
        prompt: 'When should you prefer BufferedReader + StringTokenizer or line parsing over Scanner in coding drills?',
        answer: 'For large competitive/DSA inputs, BufferedReader avoids Scanner regex overhead and makes line boundaries explicit.',
      },
    ],
    evidenceCriteria: [
      'Reads mixed integer and multi-word line input without skipping text.',
      'Rejects non-numeric tokens gracefully without an unhandled stack trace.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Review console I/O and formatted output conventions',
        durationMinutes: 12,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-oracle-java-tutorials',
            exactSection: 'Tutorial index',
            purpose: 'Look up Scanner token vs line reading and printf format specifiers.',
            variant: 'java',
          },
          {
            resourceId: 'res-devjava-lang-basics',
            exactSection: 'Language Basics',
            purpose: 'Check operator precedence when formatting mixed strings and numbers.',
            variant: 'java',
          },
        ],
        instructions: 'Compare nextInt()/nextLine() token behavior against reading lines and parsing, plus %d, %s, and %.2f format specifiers.',
        observableCriteria: 'Explains the difference between token-based and line-based input.',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Trace the input buffer after nextInt()',
        durationMinutes: 6,
        required: true,
        instructions: 'Sketch the byte stream "42\\nDesk Lamp\\n" and show the cursor position before and after nextInt() and nextLine().',
        observableCriteria: 'Cursor clearly sits before \\n after nextInt().',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Implement ProfilePrompt.java with validation',
        durationMinutes: 15,
        required: true,
        instructions: 'Build ProfilePrompt.java reading id, multi-word label, and decimal temperature, validating malformed tokens and missing EOF lines.',
        observableCriteria: 'Cleanly formats valid input and emits diagnostic + non-zero exit on invalid input.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Pipe boundary inputs via terminal stdin',
        durationMinutes: 8,
        required: true,
        instructions: 'Test valid input, empty label line, negative temperature, and "abc" by piping strings into java ProfilePrompt.',
        observableCriteria: 'All four piped cases behave deterministically with zero uncaught exceptions.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall Scanner newline and BufferedReader trade-offs',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts without referencing ProfilePrompt.java.',
        observableCriteria: 'Accurately identifies buffered newline behavior and parsing strategy.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Keep a reusable FastInput snippet',
        durationMinutes: 5,
        required: true,
        instructions: 'Summarize your preferred line-parsing pattern so future drills never stall on skipped lines or slow I/O.',
        observableCriteria: 'Short reusable snippet saved with a one-line edge-case note.',
      },
    ],
  },

  // Lesson 5 — obj.lang.control-flow
  {
    id: 'les.lang.java.conditionals-logic',
    moduleId: 'mod.lang.foundations.java',
    title: 'Branching with if/else-if & Short-Circuit Boolean Logic',
    objective: 'Write mutually exclusive conditions and reason safely about short-circuit && and || evaluation.',
    objectiveIds: ['obj.lang.control-flow'],
    applicableVariants: JAVA_ONLY,
    resourceAssignments: [
      {
        resourceId: 'res-devjava-control-flow',
        exactSection: 'Language Basics / Control Flow',
        purpose: 'Study if, else-if, else blocks and relational/logical operators.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Implement LeapClassifier.java taking an integer year and printing whether it is a leap year (divisible by 400, or divisible by 4 and not 100), rejecting years <= 0. Add a second method safePositiveRatio(int num, int den) using short-circuit logic (den != 0 && num / den >= 2) to guard against division by zero.',
      checks:
        '2000 -> leap, 1900 -> not leap, 2024 -> leap, 2023 -> not leap, 0 and -4 -> invalid. safePositiveRatio(10, 0) returns false without throwing ArithmeticException.',
      hint: 'Check the most specific boundary rule first or express the leap predicate explicitly with parentheses.',
    },
    recallPrompts: [
      {
        prompt: 'What makes a && b safe when a checks den != 0 and b divides by den?',
        answer: 'Java evaluates && left-to-right and short-circuits: if a is false, b is never evaluated.',
      },
      {
        prompt: 'Why is if / else-if safer than three separate if statements for mutually exclusive ranges like grades?',
        answer: 'Separate ifs can match multiple branches or overwrite output unexpectedly; else-if guarantees at most one branch runs.',
      },
    ],
    evidenceCriteria: [
      'Tests century boundaries (1900, 2000), ordinary leap years (2024), and invalid inputs (0, -1).',
      'Uses short-circuit guarding without throwing on den == 0.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Read Dev.java Controlling Flow (if/else section)',
        durationMinutes: 12,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-devjava-control-flow',
            exactSection: 'Language Basics / Control Flow',
            purpose: 'Cover conditional branching and block scoping rules.',
            variant: 'java',
          },
        ],
        instructions: 'Read the if-then-else guidance and note Java requirement that conditions have strict boolean type.',
        observableCriteria: 'Can explain why if (x) fails to compile when x is an int.',
      },
      javaOptionalSecondary(
        'res-am-java-if-else',
        'Control Flow / If-Else',
        'Optional secondary walkthrough on Java if-else chains.',
        10
      ),
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Build a truth table for leap-year boundaries',
        durationMinutes: 8,
        required: true,
        instructions: 'Fill out rows for 1900, 2000, 2024, 2023, 0, and -1 across year % 400, year % 100, and year % 4.',
        observableCriteria: 'Every row produces the expected boolean result.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Implement LeapClassifier.java and safe guard',
        durationMinutes: 12,
        required: true,
        instructions: 'Write both isLeapYear(int) with <= 0 rejection and safePositiveRatio(int, int) guarded by &&.',
        observableCriteria: 'All six test inputs and den == 0 match expected outputs.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Test boundary triplet (-1, 0, 1) and De Morgan rewrite',
        durationMinutes: 6,
        required: true,
        instructions: 'Rewrite !(a && b) as (!a || !b) for one validation guard and verify equivalence across all 4 boolean input pairs.',
        observableCriteria: 'Equivalent truth output across (T,T), (T,F), (F,T), (F,F).',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Active recall on short-circuit evaluation',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts aloud without viewing code.',
        observableCriteria: 'Explains short-circuit order and exclusive branching accurately.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Note operator precedence pitfall (&& before ||)',
        durationMinutes: 3,
        required: true,
        instructions: 'Record a reminder to always parenthesize mixed && and || clauses.',
        observableCriteria: 'One-line reminder added to control-flow notes.',
      },
    ],
  },

  // Lesson 6 — obj.lang.control-flow
  {
    id: 'les.lang.java.switch-enums',
    moduleId: 'mod.lang.foundations.java',
    title: 'Exhaustive switch Dispatch & enum Modeling',
    objective: 'Replace magic-number menu branches with typed enums and safe switch expressions/statements.',
    objectiveIds: ['obj.lang.control-flow'],
    applicableVariants: JAVA_ONLY,
    resourceAssignments: [
      {
        resourceId: 'res-devjava-control-flow',
        exactSection: 'Language Basics / Control Flow',
        purpose: 'Review switch statements, switch expressions (->), and fall-through prevention.',
        variant: 'java',
      },
      {
        resourceId: 'res-devjava-oop',
        exactSection: 'OOP Concepts',
        purpose: 'Connect enums to typed domain values with fixed valid states.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Create ShapeCalc.java defining enum Shape { CIRCLE, RECTANGLE, TRIANGLE, UNKNOWN }. Map user menu text ("circle", "rect", "tri") to Shape with case-insensitive matching (defaulting to UNKNOWN), then compute area using a Java switch expression with arrow labels (->). Reject negative dimensions.',
      checks:
        '"circle" with r=2 prints 12.57; "rect" with 3x4 prints 12.00; "tri" with b=5, h=2 prints 5.00; "hexagon" prints invalid choice; negative dimension prints validation error.',
      hint: 'Using arrow labels (->) in switch expressions prevents accidental fall-through between cases.',
    },
    recallPrompts: [
      {
        prompt: 'What bug happens in a classic colon switch statement when you forget break?',
        answer: 'Execution falls straight through into the next case body even though its label did not match.',
      },
      {
        prompt: 'Why is switching on an enum safer than switching on raw integers like 1, 2, 3?',
        answer: 'Enums name valid states explicitly and let the compiler catch unhandled enum constants in exhaustive switch expressions.',
      },
    ],
    evidenceCriteria: [
      'Uses enum dispatch with no accidental fall-through.',
      'Handles unknown menu strings and negative dimensions defensively.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Read Dev.java switch and enum concepts',
        durationMinutes: 12,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-devjava-control-flow',
            exactSection: 'Language Basics / Control Flow',
            purpose: 'Compare classic switch + break with modern arrow switch expressions.',
            variant: 'java',
          },
          {
            resourceId: 'res-devjava-oop',
            exactSection: 'OOP Concepts',
            purpose: 'Understand enum constants as finite named values.',
            variant: 'java',
          },
        ],
        instructions: 'Compare arrow labels (->) and classic colon labels, noting exhaustiveness checks on enums.',
        observableCriteria: 'Lists one benefit of arrow switch over colon switch.',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Contrast parsing vs computation responsibilities',
        durationMinutes: 6,
        required: true,
        instructions: 'Note why parsing raw strings into an enum at the input boundary keeps calculation code free of magic strings.',
        observableCriteria: 'Clear 2-step flow: parse command -> dispatch enum.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Build ShapeCalc.java with enum switch expression',
        durationMinutes: 15,
        required: true,
        instructions: 'Implement Shape enum, string parser, negative-dimension validation, and arrow switch area calculation.',
        observableCriteria: 'All valid shapes and invalid/negative inputs return exact expected results.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Check exhaustiveness with a new enum value',
        durationMinutes: 6,
        required: true,
        instructions: 'Temporarily add SQUARE to Shape and observe the compiler diagnostic on the switch expression, then handle or revert cleanly.',
        observableCriteria: 'Confirms compiler-checked exhaustiveness catches missing branches.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall fall-through and enum benefits',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Correctly names fall-through and exhaustiveness.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Save a default-handling note for CLI menus',
        durationMinutes: 2,
        required: true,
        instructions: 'Note the rule: normalize case and trim user commands before matching; always handle UNKNOWN.',
        observableCriteria: 'Note saved for the task tracker milestone.',
      },
    ],
  },

  // Lesson 7 — obj.lang.loops-invariants
  {
    id: 'les.lang.java.loops-sentinels',
    moduleId: 'mod.lang.foundations.java',
    title: 'while Loops, Sentinel Input & Termination Invariants',
    objective: 'Write terminating while loops with explicit invariants and handle empty sentinel-only streams.',
    objectiveIds: ['obj.lang.loops-invariants'],
    applicableVariants: JAVA_ONLY,
    resourceAssignments: [
      {
        resourceId: 'res-devjava-control-flow',
        exactSection: 'Language Basics / Control Flow',
        purpose: 'Study while and do-while loops and loop-exit conditions.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Implement SentinelSum.java that reads integers until the sentinel 0 appears (or EOF ends input), accumulating count, sum (as long), min, and max without storing all values. Write a 1-line loop invariant before the loop stating what sum and count represent after each iteration.',
      checks:
        'Input "0" prints count=0 without dividing by zero or printing fake min/max sentinels. Input "5 -2 9 0" prints count=3, sum=12, min=-2, max=9, mean=4.00. EOF without 0 also terminates cleanly.',
      hint: 'Track whether at least one value has been seen (count == 0) before initializing min and max.',
    },
    recallPrompts: [
      {
        prompt: 'What three facts prove a while loop terminates with the right answer?',
        answer: 'An invariant true before/after each iteration, a progress measure moving toward the stop condition, and the stop condition combining with the invariant at exit.',
      },
      {
        prompt: 'Why is initializing max = 0 a bug when summing/scanning arbitrary integers?',
        answer: 'If every input is negative (e.g., -5, -2), max incorrectly stays 0 instead of returning -2.',
      },
    ],
    evidenceCriteria: [
      'States loop invariant and termination condition in comments.',
      'Passes sentinel-only, all-negative, single-value, and EOF-terminated inputs.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Read Dev.java while and do-while loops',
        durationMinutes: 10,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-devjava-control-flow',
            exactSection: 'Language Basics / Control Flow',
            purpose: 'Compare pre-checked while vs post-checked do-while loops.',
            variant: 'java',
          },
        ],
        instructions: 'Notice why pre-checked while fits sentinel-only input where the body must run zero times.',
        observableCriteria: 'Explains one case where do-while fails on immediate sentinel input.',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Write a state trace table for SentinelSum',
        durationMinutes: 8,
        required: true,
        instructions: 'Dry-run input "-5 -2 0" row by row showing token, count, sum, min, and max after each step.',
        observableCriteria: 'Final row correctly shows count=2, sum=-7, min=-5, max=-2.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Build SentinelSum.java with invariant comment',
        durationMinutes: 14,
        required: true,
        instructions: 'Implement SentinelSum using long for sum, checking hasNextInt() for EOF safety, and guarding count == 0.',
        observableCriteria: 'Zero division impossible; negative-only stream reports true min and max.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Run empty, singleton, and large-value stress inputs',
        durationMinutes: 8,
        required: true,
        instructions: 'Test "0", "-7 0", "2000000000 2000000000 0", and EOF-only input without a trailing 0.',
        observableCriteria: 'Large sum prints 4000000000 without int overflow.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall loop invariants and min/max initialization',
        durationMinutes: 5,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Names invariant, progress measure, and negative-input bug.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Record sentinel/EOF checklist',
        durationMinutes: 3,
        required: true,
        instructions: 'Add a short note: always check count == 0 before computing mean, min, or max.',
        observableCriteria: 'Checklist recorded in loop notes.',
      },
    ],
  },

  // Lesson 8 — obj.lang.loops-invariants
  {
    id: 'les.lang.java.for-nested-loops',
    moduleId: 'mod.lang.foundations.java',
    title: 'for Loops, Nested Bounds & break/continue',
    objective: 'Control counted and nested iteration bounds precisely and count total inner-body executions.',
    objectiveIds: ['obj.lang.loops-invariants'],
    applicableVariants: JAVA_ONLY,
    resourceAssignments: [
      {
        resourceId: 'res-devjava-control-flow',
        exactSection: 'Language Basics / Control Flow',
        purpose: 'Study for loops, enhanced for-each syntax, break, and continue.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Create PatternLab.java with three methods for n >= 0: (1) printRightTriangle(n) emitting n rows of # with row r containing r symbols, (2) countPairs(n) counting (i, j) with 0 <= i < j < n via nested loops and confirming it equals n*(n-1)/2, and (3) firstMultipleAbove(start, step, limit) using continue/break to skip negatives and stop at limit.',
      checks:
        'n=0 prints nothing and countPairs(0)=0; n=1 gives 1 row and 0 pairs; n=5 gives 10 pairs. Confirm exact iteration count formula matches loop counter.',
      hint: 'Using half-open bounds [0, n) keeps loop iteration counts immediately equal to n.',
    },
    recallPrompts: [
      {
        prompt: 'How many iterations run in for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++)?',
        answer: '(n - 1) + (n - 2) + ... + 1 = n * (n - 1) / 2 iterations.',
      },
      {
        prompt: 'What is the difference between break and continue inside a nested inner loop?',
        answer: 'break exits only the innermost loop immediately; continue skips the rest of the current inner iteration and jumps to its update step.',
      },
    ],
    evidenceCriteria: [
      'Matches empirical pair count against n*(n-1)/2 for n in {0, 1, 5, 10}.',
      'Explains break/continue scope accurately.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Read Dev.java for, break, and continue sections',
        durationMinutes: 12,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-devjava-control-flow',
            exactSection: 'Language Basics / Control Flow',
            purpose: 'Understand counted for loops and structured loop jumps.',
            variant: 'java',
          },
        ],
        instructions: 'Trace init -> condition -> body -> update order for a for loop, noting when condition stops iteration.',
        observableCriteria: 'Correctly predicts update timing with continue.',
      },
      javaOptionalSecondary(
        'res-am-java-loops',
        'Control Flow / For Loop',
        'Optional alternate summary of Java for loops.',
        10
      ),
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Count nested-loop work before coding',
        durationMinutes: 6,
        required: true,
        instructions: 'Evaluate inner-body count manually for n=0, 1, 4, and 5 when j starts at i + 1.',
        observableCriteria: 'Manual totals match 0, 0, 6, and 10.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Implement PatternLab.java methods',
        durationMinutes: 15,
        required: true,
        instructions: 'Write printRightTriangle, countPairs, and firstMultipleAbove with defensive n < 0 guards.',
        observableCriteria: 'All assertions pass and countPairs matches formula using long arithmetic.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Test boundary rows and break/continue skip cases',
        durationMinutes: 6,
        required: true,
        instructions: 'Run printRightTriangle and firstMultipleAbove against n=0, n=1, negative ranges, and a limit smaller than the first positive multiple.',
        observableCriteria: 'Zero off-by-one rows, infinite loops, or unexpected negative outputs.',
      },
      {
        slug: 'stretch-lcp',
        kind: 'practice',
        title: 'Optional stretch: LeetCode Longest Common Prefix',
        durationMinutes: 15,
        required: false,
        problemRefs: ['leetcode:longest-common-prefix'],
        instructions: 'Apply nested index bounds (character index outer, string index inner) with early stop on mismatch.',
        observableCriteria: 'Handles empty array, singleton string, and zero common prefix.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall triangular count and jump scope',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts from memory.',
        observableCriteria: 'States n*(n-1)/2 and inner-loop scope cleanly.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Note off-by-one rule for half-open ranges',
        durationMinutes: 3,
        required: true,
        instructions: 'Write down the habit: prefer i = 0; i < n over i <= n - 1 unless inclusive semantics are genuinely required.',
        observableCriteria: 'Habit recorded in notes.',
      },
    ],
  },

  // Lesson 9 — obj.lang.loops-invariants
  {
    id: 'les.lang.java.math-loop-drills',
    moduleId: 'mod.lang.foundations.java',
    title: 'Math Drills: Primality (d <= n/d), Digit Reversal & Fibonacci',
    objective: 'Implement classic iterative math loops safely without overflow or floating-point rounding bugs.',
    objectiveIds: ['obj.lang.loops-invariants'],
    applicableVariants: JAVA_ONLY,
    resourceAssignments: [
      {
        resourceId: 'res-devjava-control-flow',
        exactSection: 'Language Basics / Control Flow',
        purpose: 'Apply loops and early returns to numeric algorithms.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Implement MathDrills.java with three iterative methods: (1) isPrime(long n) checking divisors using d <= n / d so d * d cannot overflow, (2) reverseDigits(long n) preserving sign or documenting nonnegative contract and detecting overflow safely, and (3) fibonacci(int k) returning long values iteratively for 0 <= k <= 90.',
      checks:
        'isPrime: -3, 0, 1 -> false; 2, 3, 97 -> true; 49, 100 -> false. reverseDigits: 0 -> 0, 1200 -> 21, 12345 -> 54321. fibonacci: fib(0)=0, fib(1)=1, fib(10)=55, fib(50)=12586269025.',
      hint: 'Update Fibonacci state with next = prev + curr; prev = curr; curr = next; so values are never overwritten too early.',
    },
    recallPrompts: [
      {
        prompt: 'Why is d <= n / d better than d * d <= n in a trial-division primality loop?',
        answer: 'Near the maximum value of int or long, d * d can silently overflow and wrap negative, turning the loop condition wrong or infinite.',
      },
      {
        prompt: 'Why do we check k <= 90 (actually 92 max for signed 64-bit long) for iterative Fibonacci?',
        answer: 'Fibonacci grows exponentially; fib(93) overflows signed 64-bit long.',
      },
    ],
    evidenceCriteria: [
      'Passes boundary cases (n <= 1, n = 2, trailing-zero reversal, fib(0)/fib(1)/fib(50)).',
      'Uses division bound d <= n / d instead of sqrt or d * d.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Review loop termination and numeric bounds',
        durationMinutes: 8,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-devjava-control-flow',
            exactSection: 'Language Basics / Control Flow',
            purpose: 'Connect early return inside loops to clean algorithm exit.',
            variant: 'java',
          },
        ],
        instructions: 'Derive why any composite n has a factor <= sqrt(n) and how d <= n / d expresses that in pure integer math.',
        observableCriteria: 'Proves in two lines why checking beyond sqrt(n) is redundant.',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Trace digit extraction and Fibonacci state swap',
        durationMinutes: 8,
        required: true,
        instructions: 'Dry-run reverseDigits(1200) and fibonacci(6) in a state table.',
        observableCriteria: 'Table clearly shows trailing zeros disappearing and prev/curr advancing cleanly.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Implement MathDrills.java with boundary tests',
        durationMinutes: 16,
        required: true,
        instructions: 'Write isPrime, reverseDigits, and iterative fibonacci plus a small main() self-check suite printing PASS/FAIL.',
        observableCriteria: 'Every specified boundary case prints PASS with zero overflow.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Practise digit loops on LeetCode Palindrome Number',
        durationMinutes: 25,
        required: true,
        problemRefs: ['leetcode:palindrome-number'],
        instructions: 'Solve without converting the integer to a string; handle negative numbers and trailing-zero numbers like 10.',
        observableCriteria: 'Passes all negative, 0, single-digit, 10, and palindrome test cases.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall overflow-safe primality and Fibonacci limits',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts aloud without looking at MathDrills.java.',
        observableCriteria: 'Explains d <= n/d and 64-bit Fibonacci overflow accurately.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Note integer-loop invariant habits',
        durationMinutes: 4,
        required: true,
        instructions: 'Record negative-number and trailing-zero edge checks for modulo/division loops.',
        observableCriteria: 'Two concrete edge checks added to drill log.',
      },
    ],
  },

  // Lesson 10 — obj.lang.functions-scope
  {
    id: 'les.lang.java.methods-contracts',
    moduleId: 'mod.lang.foundations.java',
    title: 'Methods, Pure Helpers, Overloading & Return Contracts',
    objective: 'Decompose duplicated logic into focused methods with clear preconditions and return values.',
    objectiveIds: ['obj.lang.functions-scope'],
    applicableVariants: JAVA_ONLY,
    resourceAssignments: [
      {
        resourceId: 'res-devjava-classes',
        exactSection: 'Classes and Objects',
        purpose: 'Study method declarations, parameters, return types, and overloading.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Create StatsHelpers.java containing pure static helpers: clamp(int value, int low, int high) throwing IllegalArgumentException if low > high, maxOfTwo(int a, int b), maxOfTwo(double a, double b) (overloaded), and isEven(int n) checking n % 2 == 0 safely for negatives. Keep main() strictly as a test driver.',
      checks:
        'clamp(5, 0, 10)=5; clamp(-3, 0, 10)=0; clamp(15, 0, 10)=10; clamp(1, 5, 2) throws IllegalArgumentException. isEven(-4)=true, isEven(-3)=false.',
      hint: 'Check n % 2 == 0 rather than n % 2 == 1 because -3 % 2 evaluates to -1 in Java.',
    },
    recallPrompts: [
      {
        prompt: 'What constitutes a method signature for overloading in Java — does return type alone distinguish two overloads?',
        answer: 'No. Overloading depends on method name and parameter list (types, order, count); differing only by return type does not compile.',
      },
      {
        prompt: 'Why is isEven(n) written as n % 2 == 0 instead of n % 2 != 1?',
        answer: 'Even though both happen to give the same boolean for ints, == 0 expresses divisibility directly and avoids bugs if someone writes n % 2 == 1 for oddness (which breaks on -3).',
      },
    ],
    evidenceCriteria: [
      'Separates pure computation helpers from System.out printing.',
      'Validates illegal range preconditions explicitly.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Read Dev.java methods and parameters section',
        durationMinutes: 12,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-devjava-classes',
            exactSection: 'Classes and Objects',
            purpose: 'Learn method syntax, signatures, overloading, and return contracts.',
            variant: 'java',
          },
        ],
        instructions: 'Note what belongs in a method signature and how Java passes arguments by value.',
        observableCriteria: 'Lists valid vs invalid overload pairs.',
      },
      javaOptionalSecondary(
        'res-am-java-methods',
        'Methods Basics',
        'Optional secondary read on Java methods and overloading.',
        10
      ),
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Define preconditions and pure return contracts',
        durationMinutes: 6,
        required: true,
        instructions: 'Write a 1-line contract (inputs, precondition, return value, side effects = none) for each helper in StatsHelpers.',
        observableCriteria: 'None of the calculation helpers read stdin or print stdout.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Build StatsHelpers.java with overloaded helpers',
        durationMinutes: 14,
        required: true,
        instructions: 'Implement clamp, overloaded maxOfTwo, and isEven plus assertions in main().',
        observableCriteria: 'All positive, negative, boundary, and exception tests pass.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Refactor one earlier drill to call a helper method',
        durationMinutes: 8,
        required: true,
        instructions: 'Extract a reusable helper (e.g., isLeapYear or isPrime) so main() only parses input, calls helper, and prints.',
        observableCriteria: 'main() stays concise with zero duplicate validation logic.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall overloading and negative-remainder rules',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts without peeking.',
        observableCriteria: 'States signature rule and negative modulo behavior accurately.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Record a purity checklist for DSA helpers',
        durationMinutes: 3,
        required: true,
        instructions: 'Note: keep algorithmic methods free of I/O so they are trivial to test directly.',
        observableCriteria: 'Reminder added to notes.',
      },
    ],
  },

  // Lesson 11 — obj.lang.functions-scope
  {
    id: 'les.lang.java.scope-packages',
    moduleId: 'mod.lang.foundations.java',
    title: 'Local Scope, Call-Stack Tracing & Multi-Class Packages',
    objective: 'Trace nested method call frames accurately and split helper classes cleanly into a package.',
    objectiveIds: ['obj.lang.functions-scope'],
    applicableVariants: JAVA_ONLY,
    resourceAssignments: [
      {
        resourceId: 'res-devjava-oop',
        exactSection: 'OOP Concepts',
        purpose: 'Review packages, namespace organization, and multi-file class compilation.',
        variant: 'java',
      },
      {
        resourceId: 'res-devjava-classes',
        exactSection: 'Classes and Objects',
        purpose: 'Review parameter scope, shadowing, and visibility modifiers.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Organize two files inside package app.util: MathUtils.java (public static int max3(int a, int b, int c) calling max2) and App.java in package app importing app.util.MathUtils. Compile both into an out/ directory using javac -d out and run with java -cp out app.App. Draw the call stack when max3(4, 9, 2) executes.',
      checks:
        'Clean compile with javac -d out creates out/app/util/MathUtils.class and out/app/App.class; java -cp out app.App prints 9; modifying a local int parameter inside a helper leaves the caller variable unchanged.',
      hint: 'Match directory layout (app/util/MathUtils.java) to the package declaration and run using the fully qualified class name (app.App).',
    },
    recallPrompts: [
      {
        prompt: 'What happens to a primitive caller variable x when a helper method increments its parameter n?',
        answer: 'n is a separate copy in the helper stack frame; modifying n has zero effect on x in the caller frame.',
      },
      {
        prompt: 'Why must java be launched with the fully qualified name app.App from the classpath root out/?',
        answer: 'Packages map directly to directory paths relative to the classpath root so the JVM locates out/app/App.class.',
      },
    ],
    evidenceCriteria: [
      'Compiles multi-package project via javac -d out cleanly.',
      'Traces nested stack frames with exact local variable snapshots.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Review packages and local variable scope on Dev.java',
        durationMinutes: 12,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-devjava-oop',
            exactSection: 'OOP Concepts',
            purpose: 'Understand package declarations and imports.',
            variant: 'java',
          },
          {
            resourceId: 'res-devjava-classes',
            exactSection: 'Classes and Objects',
            purpose: 'Understand local scope and stack-frame lifetime.',
            variant: 'java',
          },
        ],
        instructions: 'Note public vs package-private visibility and why local variables vanish when a method returns.',
        observableCriteria: 'Explains why package-private classes cannot be imported across packages.',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Trace stack frames for max3(4, 9, 2)',
        durationMinutes: 8,
        required: true,
        instructions: 'Write the active stack frames from bottom (main) to top (max2) at peak depth, showing local variable values and return flow.',
        observableCriteria: 'Every push/pop order matches Java call execution.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Split and compile app.App and app.util.MathUtils',
        durationMinutes: 15,
        required: true,
        instructions: 'Create both package directories, implement max2/max3 plus a primitive pass-by-value demo, compile with javac -d out, and run java -cp out app.App.',
        observableCriteria: 'out/ mirrors package layout and prints expected values with exit 0.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Test a local-scope boundary error',
        durationMinutes: 5,
        required: true,
        instructions: 'Confirm a variable declared inside an if block cannot be read outside that block, then restore clean compilation.',
        observableCriteria: 'Identifies javac cannot-find-symbol message as block-scope enforcement.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall stack-frame isolation and package launches',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Clear distinction between caller frame and callee copy.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Save your multi-file javac -d out command',
        durationMinutes: 3,
        required: true,
        instructions: 'Record your compile/run template for multi-file Java exercises (including placing out/ in .gitignore later).',
        observableCriteria: 'Template saved cleanly.',
      },
    ],
  },

  // Lesson 12 — obj.lang.arrays-strings-matrices
  {
    id: 'les.lang.java.arrays-traversals',
    moduleId: 'mod.lang.foundations.java',
    title: 'Arrays (int[]), Bounds Safety, Search & In-Place Reversal',
    objective: 'Traverse fixed arrays within [0, a.length) to compute stats, linear search, and reverse in place.',
    objectiveIds: ['obj.lang.arrays-strings-matrices'],
    applicableVariants: JAVA_ONLY,
    resourceAssignments: [
      {
        resourceId: 'res-devjava-lang-basics',
        exactSection: 'Language Basics',
        purpose: 'Study array allocation, .length property, indexing, and copying.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Create ArrayLab.java with four methods handling null/empty arrays safely: (1) minMaxMean(int[] a) throwing IllegalArgumentException on empty, (2) linearSearch(int[] a, int target) returning the first index or -1, (3) reverseInPlace(int[] a) swapping opposite ends with two indices, and (4) isSorted(int[] a).',
      checks:
        'Empty array -> linearSearch returns -1, isSorted returns true, reverseInPlace is a no-op, minMaxMean rejects safely. Singleton [7] -> unchanged. Even [1,2,3,4] -> [4,3,2,1]. Odd [1,2,3] -> [3,2,1]. Duplicate search returns first index.',
      hint: 'Loop while (left < right) when reversing so the middle element of an odd-length array stays untouched.',
    },
    recallPrompts: [
      {
        prompt: 'What is the valid index range for an array int[] a of length n, and what happens at a[n]?',
        answer: 'Valid indices are 0 through n - 1 inclusive; accessing a[n] or a[-1] throws ArrayIndexOutOfBoundsException at runtime.',
      },
      {
        prompt: 'In Java, is a.length a field or a method call?',
        answer: 'On arrays it is a final field (a.length), whereas on String it is a method (s.length()) and on Collections it is size().',
      },
    ],
    evidenceCriteria: [
      'Handles empty, singleton, even, odd, and duplicate-element arrays.',
      'Reverses in place using O(1) extra space.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Read Dev.java arrays documentation',
        durationMinutes: 12,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-devjava-lang-basics',
            exactSection: 'Language Basics',
            purpose: 'Understand Java array creation, default element values, and bounds checking.',
            variant: 'java',
          },
        ],
        instructions: 'Read array declaration/indexing rules and contrast index-based for loops with enhanced for-each loops.',
        observableCriteria: 'Explains why enhanced for-each cannot reverse an array in place.',
      },
      javaOptionalSecondary(
        'res-am-java-arrays',
        'Arrays Basics',
        'Optional alternate summary of Java arrays.',
        10
      ),
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Dry-run two-pointer reversal on even and odd arrays',
        durationMinutes: 6,
        required: true,
        instructions: 'Trace left, right, and array contents for [10, 20, 30, 40] and [10, 20, 30].',
        observableCriteria: 'Loop terminates cleanly with zero redundant self-swaps or out-of-bounds reads.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Build ArrayLab.java with full edge-case checks',
        durationMinutes: 16,
        required: true,
        instructions: 'Implement minMaxMean (using long sum), linearSearch, reverseInPlace, and isSorted with an automated main() check driver.',
        observableCriteria: 'All empty, singleton, duplicate, negative, and parity cases pass.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Practise in-place array indexing on LeetCode Move Zeroes',
        durationMinutes: 25,
        required: true,
        problemRefs: ['leetcode:move-zeroes'],
        instructions: 'Partition non-zero elements forward while keeping relative order in O(n) time and O(1) extra space.',
        observableCriteria: 'Handles all-zero, no-zero, empty, and single-element arrays.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall array bounds and length syntax',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Distinguishes .length, .length(), and .size() accurately.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Add a 4-case array test matrix to notes',
        durationMinutes: 2,
        required: true,
        instructions: 'Save the standard test checklist: empty, singleton, duplicates, negative/extreme values.',
        observableCriteria: 'Checklist recorded.',
      },
    ],
  },

  // Lesson 13 — obj.lang.arrays-strings-matrices
  {
    id: 'les.lang.java.strings-frequency',
    moduleId: 'mod.lang.foundations.java',
    title: 'String, StringBuilder, Palindromes & Frequency Tables',
    objective: 'Avoid quadratic string concatenation and value-equality bugs while building frequency arrays.',
    objectiveIds: ['obj.lang.arrays-strings-matrices'],
    applicableVariants: JAVA_ONLY,
    resourceAssignments: [
      {
        resourceId: 'res-devjava-lang-basics',
        exactSection: 'Language Basics',
        purpose: 'Ground char handling, indexing, and expressions.',
        variant: 'java',
      },
      {
        resourceId: 'res-oracle-java-tutorials',
        exactSection: 'Tutorial index',
        purpose: 'Official reference for String immutability, equals(), charAt(), and StringBuilder.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Write StringLab.java with: (1) normalizeLetters(String s) using StringBuilder to keep ASCII letters lowercased, (2) isPalindrome(String s) comparing ends of the normalized text, and (3) letterFrequencies(String s) returning an int[26] after validating characters sit in a..z (ignoring non-letters cleanly). Also verify "hello".equals(new String("hello")) vs ==.',
      checks:
        '"" -> palindrome true and all-zero int[26]; "A man, a plan, a canal: Panama" -> true; "race a car" -> false; "ab!" never throws ArrayIndexOutOfBoundsException when building int[26].',
      hint: 'Check ch >= \'a\' && ch <= \'z\' before indexing freq[ch - \'a\'] so Unicode or punctuation never goes out of bounds.',
    },
    recallPrompts: [
      {
        prompt: 'Why does concatenating s = s + ch inside a loop of length n take O(n^2) time in Java?',
        answer: 'String is immutable, so every + allocates a brand-new character array and copies all previous characters; StringBuilder appends in amortized O(1).',
      },
      {
        prompt: 'Why must you compare String contents with .equals() instead of ==?',
        answer: '== compares whether two references point to the exact same object in memory; .equals() compares the character sequence.',
      },
    ],
    evidenceCriteria: [
      'Uses StringBuilder for loop-built strings and .equals() for equality.',
      'Guards character range before indexing into int[26].',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Study String immutability and StringBuilder',
        durationMinutes: 12,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-oracle-java-tutorials',
            exactSection: 'Tutorial index',
            purpose: 'Read String vs StringBuilder semantics and .equals() contract.',
            variant: 'java',
          },
          {
            resourceId: 'res-devjava-lang-basics',
            exactSection: 'Language Basics',
            purpose: 'Review char literals and integer subtraction (ch - \'a\').',
            variant: 'java',
          },
        ],
        instructions: 'Note charAt(), toCharArray(), Character.isLetterOrDigit(), and why String equality requires .equals().',
        observableCriteria: 'Can explain why s1 == s2 can be true for literals yet false for new String(...).',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Map ASCII offset indexing',
        durationMinutes: 6,
        required: true,
        instructions: 'Verify offsets for \'a\', \'z\', \'A\', and \'!\' under ch - \'a\', noting which values fall outside 0..25.',
        observableCriteria: 'Demonstrates explicit guard before indexing int[26].',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Build StringLab.java with normalized palindrome and frequency count',
        durationMinutes: 15,
        required: true,
        instructions: 'Implement normalizeLetters, isPalindrome, letterFrequencies, and the == vs .equals() check.',
        observableCriteria: 'All empty, punctuation, mixed-case, and non-ASCII guard tests pass.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Solve LeetCode Valid Anagram with an int[26] frequency table',
        durationMinutes: 25,
        required: true,
        problemRefs: ['leetcode:valid-anagram'],
        instructions: 'Return false immediately if lengths differ, increment for s and decrement for t, then confirm all counts are 0.',
        observableCriteria: 'O(n) time, O(1) space (for fixed lowercase English alphabet), handles mismatched lengths cleanly.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall String immutability and == vs .equals()',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Accurately explains O(n^2) concatenation and reference equality.',
      },
      {
        slug: 'stretch-palindrome',
        kind: 'practice',
        title: 'Optional stretch: Valid Palindrome in O(1) extra space',
        durationMinutes: 15,
        required: false,
        problemRefs: ['leetcode:valid-palindrome'],
        instructions: 'Solve using two indices directly on the input string without allocating a normalized copy.',
        observableCriteria: 'Skips non-alphanumerics safely while guarding left < right.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Save StringBuilder and .equals() watch-list',
        durationMinutes: 3,
        required: true,
        instructions: 'Record the two Java string traps (== reference equality and loop += concatenation) plus ASCII range checks for frequency tables.',
        observableCriteria: 'Three concise bullet reminders added to string notes.',
      },
    ],
  },

  // Lesson 14 — obj.lang.arrays-strings-matrices
  {
    id: 'les.lang.java.matrices-2d',
    moduleId: 'mod.lang.foundations.java',
    title: '2D Arrays (int[][]), Row-Major Traversal & Square Transpose',
    objective: 'Traverse rectangular and ragged 2D arrays safely and transpose a square matrix in place.',
    objectiveIds: ['obj.lang.arrays-strings-matrices'],
    applicableVariants: JAVA_ONLY,
    resourceAssignments: [
      {
        resourceId: 'res-devjava-lang-basics',
        exactSection: 'Language Basics',
        purpose: 'Review multidimensional arrays as arrays of arrays in Java.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Create MatrixLab.java with: (1) rowSums(int[][] m) computing each row sum using m[r].length (not assuming square!), (2) isSquare(int[][] m) verifying every row has length m.length, and (3) transposeInPlace(int[][] m) swapping m[r][c] and m[c][r] only for c = r + 1 .. n - 1 after validating isSquare.',
      checks:
        'Empty matrix gives empty rowSums; ragged matrix {{1,2},{3,4,5}} yields [3, 12] and isSquare=false; 3x3 matrix transposed twice equals original matrix.',
      hint: 'Starting the inner loop at c = 0 instead of c = r + 1 swaps every pair twice and leaves the matrix unchanged.',
    },
    recallPrompts: [
      {
        prompt: 'Why does a Java 2D array allow rows of different lengths?',
        answer: 'int[][] is an array of references to independent int[] row objects; each row holds its own length.',
      },
      {
        prompt: 'In an in-place square transpose, why must the inner loop start at c = r + 1?',
        answer: 'Starting at 0 swaps (r, c) with (c, r) twice (undoing the transpose), and diagonal entries (r == c) do not need swapping.',
      },
    ],
    evidenceCriteria: [
      'Uses m[r].length safely on rectangular and ragged inputs.',
      'Rejects non-square matrices before attempting in-place transpose.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Review multidimensional arrays on Dev.java',
        durationMinutes: 10,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-devjava-lang-basics',
            exactSection: 'Language Basics',
            purpose: 'Verify Java array-of-arrays memory layout and indexing syntax.',
            variant: 'java',
          },
        ],
        instructions: 'Note how m.length gives row count and m[r].length gives column count for row r.',
        observableCriteria: 'Explains null row vs empty row checks.',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Draw upper-triangle swaps for a 3x3 matrix',
        durationMinutes: 6,
        required: true,
        instructions: 'List the exact (r, c) coordinate pairs swapped when c starts at r + 1 for n = 3.',
        observableCriteria: 'Lists exactly (0,1), (0,2), and (1,2).',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Implement MatrixLab.java row sums and transpose',
        durationMinutes: 15,
        required: true,
        instructions: 'Build rowSums, isSquare, and transposeInPlace with explicit null/empty/ragged checks.',
        observableCriteria: 'Double transpose restores original 3x3; ragged transpose throws IllegalArgumentException.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Verify rectangular 2x4 row-major traversal',
        durationMinutes: 8,
        required: true,
        instructions: 'Print column sums for a 2x4 matrix by looping columns on the outside after confirming uniform row lengths.',
        observableCriteria: 'No ArrayIndexOutOfBoundsException when rows != cols.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall ragged arrays and upper-triangle transpose',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Names array-of-arrays model and why c = 0 fails.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Review Foundations progress before the readiness gate',
        durationMinutes: 4,
        required: true,
        instructions: 'List the 1-2 Java syntax spots (e.g., Scanner buffer, casting, bounds) you still double-check and review them once.',
        observableCriteria: 'Short personal watch-list ready before the timed gate.',
      },
    ],
  },

  // Lesson 15 — obj.lang.readiness-check (Gate)
  {
    id: 'les.lang.java.readiness-check',
    moduleId: 'mod.lang.foundations.java',
    title: 'Java Foundations Readiness Gate: CLI Statistics Utility',
    objective: 'Build, test, trace, and document a small CLI statistics tool from a blank editor in <= 35 minutes.',
    objectiveIds: ['obj.lang.readiness-check'],
    applicableVariants: JAVA_ONLY,
    resourceAssignments: [
      {
        resourceId: 'res-devjava-index',
        exactSection: 'Learn hub',
        purpose: 'Quick lookup only after the timed blank-editor attempt completes.',
        variant: 'java',
      },
      {
        resourceId: 'res-gh-markdown',
        exactSection: 'Markdown Syntax',
        purpose: 'Format a clean, reproducible README with exact javac/java run commands.',
      },
    ],
    originalExercise: {
      prompt:
        'Timed 35-minute blank-editor build: write CliStats.java reading whitespace-separated integers from stdin (stopping at EOF), rejecting invalid tokens with a clear stderr message and non-zero exit status. Output count, sum (as long), min, max, mean (%.2f), and median (handling odd/even lengths accurately) without external libraries. Document compile/run/test commands in README.md.',
      checks:
        'Empty stdin prints clear empty message (no NaN or crash); singleton [5] -> mean 5.00, median 5.00; [-3, 10, 2, 10] -> count=4, sum=19, min=-3, max=10, mean=4.75, median=6.00; invalid token "7x" writes to stderr and exits non-zero; README commands reproduce cleanly from a fresh folder.',
      hint: 'Store numbers in a dynamically growing structure or read a count first if strictly using int[], and sort a copy before picking the median.',
    },
    recallPrompts: [
      {
        prompt: 'What happens if you compute the median of an even-length sorted array [2, 5, 8, 10] with integer division (5 + 8) / 2?',
        answer: 'Integer division truncates 6.5 to 6; divide by 2.0 (or cast to double) and beware int overflow on large values using a + (b - a) / 2.0.',
      },
      {
        prompt: 'What concrete evidence proves you are ready to leave Foundations and begin DSA + Shared Depth?',
        answer: 'A working blank-editor build within 35 minutes, passing edge-case tests, clean stderr/exit-code handling, reproducible README commands, and unaided explanation of bytecode execution and loop invariants.',
      },
    ],
    evidenceCriteria: [
      'Completes blank-editor CliStats.java within 35 minutes with zero outside hints.',
      'Passes empty, singleton, negative, duplicate, even/odd median, and invalid-token tests.',
      'Explains Java execution model, loop invariants, and bounds safety without notes.',
      'README.md commands reproduce cleanly from an empty build output directory.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Review readiness rubric and README structure',
        durationMinutes: 5,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-devjava-index',
            exactSection: 'Learn hub',
            purpose: 'Confirm syllabus objectives before starting the timed build.',
            variant: 'java',
          },
          {
            resourceId: 'res-gh-markdown',
            exactSection: 'Markdown Syntax',
            purpose: 'Structure concise compile/run/test code blocks in README.md.',
          },
        ],
        instructions: 'Read the rubric and clear your editor so you start strictly from a blank file (no copy-paste from earlier labs).',
        observableCriteria: 'Empty working folder prepared and timer set to 35 minutes.',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Outline input contract and edge cases before coding',
        durationMinutes: 5,
        required: true,
        instructions: 'Jot down stdin format, output fields, error behavior on invalid tokens, and the 5 edge cases you will run.',
        observableCriteria: 'Contract includes empty, singleton, negatives, even/odd median, and malformed token.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Timed 35-min blank-editor CliStats.java build',
        durationMinutes: 35,
        required: true,
        instructions: 'Implement CliStats.java from scratch, compile with javac, and verify core output before stopping the timer.',
        observableCriteria: 'Compiles cleanly and passes happy-path plus empty/singleton inputs within 35 min.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Run edge-case test matrix and verify README',
        durationMinutes: 15,
        required: true,
        instructions: 'Run all 6 piped stdin checks (verifying stdout vs stderr and exit code) and write README.md; re-run README commands verbatim.',
        observableCriteria: 'Every test matches expected streams and exit status; README commands reproduce cleanly.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Unassisted oral/written concept check',
        durationMinutes: 8,
        required: true,
        instructions: 'Without notes, explain javac->JVM, integer overflow prevention, loop invariants, and even-length median computation.',
        observableCriteria: 'Covers all four concepts accurately plus both recall prompts.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Honest self-assessment and gap closure note',
        durationMinutes: 7,
        required: true,
        instructions: 'Record your build time, any lookup needed, and one targeted follow-up drill if you exceeded 35 minutes.',
        observableCriteria: 'Pass or retry decision logged honestly before advancing.',
      },
    ],
  },
];

// ==============================================================================
// 2. C++ & JAVA SHARED DEPTH (mod.lang.memory-collections + mod.lang.oop: 6 lessons)
// ==============================================================================

const SHARED_DEPTH_SEEDS: DraftLessonSeed[] = [
  // Lesson 16 — mod.lang.memory-collections / obj.lang.memory-references
  {
    id: 'les.lang.memory.values-aliasing',
    moduleId: 'mod.lang.memory-collections',
    title: 'Value Copies, Aliasing & Parameter Contracts',
    objective: 'Distinguish copying a value from mutating through an alias or reference across C++ and Java.',
    objectiveIds: ['obj.lang.memory-references'],
    applicableVariants: CPP_AND_JAVA,
    resourceAssignments: [
      {
        resourceId: 'res-learncpp-12-5',
        exactSection: '12.5',
        purpose: 'C++ pass-by-value vs pass-by-lvalue/const reference.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-learncpp-12-7',
        exactSection: '12.7',
        purpose: 'C++ nullable pointers vs non-null references and const placement.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-devjava-classes',
        exactSection: 'Classes and Objects',
        purpose: 'Java pass-by-value of object references: mutating target vs reassigning parameter.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Implement two experiments in your active track. C++: write incrementCopy(int), incrementRef(int&), inspect(const Student&), and bool tryUpdateScore(Student*, int) that rejects nullptr and scores outside [0, 100]; confirm trying to mutate through const Student& fails to compile. Java: write bumpPrimitive(int), mutateList(List<Integer>), and reassignList(List<Integer> list) { list = new ArrayList<>(); list.add(99); }; show why mutateList changes the caller list while reassignList and bumpPrimitive do not.',
      checks:
        'C++: original int changes only under int&; nullptr returns false without crashing; scores -1 and 101 leave state unchanged; mutating through const ref is a compile error. Java: caller int unchanged; caller List sees mutateList addition but not reassignList replacement.',
      hint: 'Ask two separate questions about every parameter: can this function mutate the caller object, and can it rebind the caller variable itself? Java always answers NO to the second question.',
    },
    recallPrompts: [
      {
        prompt: 'In Java, why does reassigning a List parameter inside a method NOT replace the caller variable?',
        answer: 'Java passes object references by value: the callee receives a copy of the reference. It can mutate the shared object on the heap, but reassigning its local reference variable only changes the copy.',
      },
      {
        prompt: 'In C++, when should you pick const T& over T& or T*?',
        answer: 'Use const T& for required read-only borrowing without copying, T& for required non-null mutation, and T* when absence (nullptr) or reseating is explicitly part of the contract.',
      },
    ],
    evidenceCriteria: [
      'Demonstrates copy vs aliasing mutation with assertions in the active language.',
      'Explains why read-only borrowing prevents accidental mutation.',
      'Tests null/invalid-boundary rejection safely.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Read reference and pointer semantics for your track',
        durationMinutes: 15,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-learncpp-12-5',
            exactSection: '12.5',
            purpose: 'Understand lvalue and const references in C++.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-learncpp-12-7',
            exactSection: '12.7',
            purpose: 'Contrast C++ pointers with references and null checks.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-devjava-classes',
            exactSection: 'Classes and Objects',
            purpose: 'Understand passing primitives vs object references in Java.',
            variant: 'java',
          },
        ],
        instructions: 'Read the section matching your active language track and note whether the caller binding itself can be changed.',
        observableCriteria: 'Lists parameter-passing contract for read-only, mutate, and optional inputs.',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Draw box-and-arrow diagrams for aliasing',
        durationMinutes: 10,
        required: true,
        instructions: 'Sketch caller and callee frames sharing one object/container box, then mark what happens during mutation vs parameter reassignment.',
        observableCriteria: 'Diagram clearly distinguishes changing box contents from moving a frame arrow.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Build the copy vs aliasing verification program',
        durationMinutes: 20,
        required: true,
        instructions: 'Implement the track-specific functions above and verify negative/boundary cases plus the C++ const compile-failure check (or Java reassignment check).',
        observableCriteria: 'All assertions pass cleanly; C++ learners record the rejected const-mutation diagnostic.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Apply defensive non-mutating reads on a helper',
        durationMinutes: 8,
        required: true,
        instructions: 'Write sumAll taking const vector<int>& (C++) or returning a sum from List<Integer> without calling mutators (Java) and assert the input stays identical.',
        observableCriteria: 'Verified with empty, singleton, and multi-element inputs.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall copy vs reference vs reassignment rules',
        durationMinutes: 5,
        required: true,
        instructions: 'Answer both recall prompts aloud across both C++ and Java intuition.',
        observableCriteria: 'Accurately explains pass-by-value of references and const borrowing.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Save a 3-line signature selection rule',
        durationMinutes: 2,
        required: true,
        instructions: 'Record how you choose parameter types before coding DSA helpers to avoid accidental O(n) copies.',
        observableCriteria: 'Decision rule saved in notes.',
      },
    ],
  },

  // Lesson 17 — mod.lang.memory-collections / obj.lang.memory-references
  {
    id: 'les.lang.memory.lifetime-heap',
    moduleId: 'mod.lang.memory-collections',
    title: 'Stack vs Heap Intuition, Storage Duration & Cleanup Models',
    objective: 'Reason about object lifetime, dangling aliases, garbage collection, and RAII cleanup.',
    objectiveIds: ['obj.lang.memory-references'],
    applicableVariants: CPP_AND_JAVA,
    resourceAssignments: [
      {
        resourceId: 'res-learncpp-12-7',
        exactSection: '12.7',
        purpose: 'Understand C++ object lifetimes and why dangling pointers/references fail.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-learncpp-16-2',
        exactSection: '16.2',
        purpose: 'Prefer RAII containers like std::vector over manual new/delete.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-devjava-oop',
        exactSection: 'OOP Concepts',
        purpose: 'Understand GC-managed heap objects and reachability in Java.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Map three values in a small program to their lifetime owner (call frame vs dynamic heap/container). C++: contrast returning a reference/pointer to a local variable (do NOT ship!) with returning std::vector<int> by value, and inspect size/capacity growth. Java: create two references to a mutable StringBuilder, null out the first reference, and prove the object remains reachable through the second until both references leave scope; also contrast mutating a StringBuilder with reassigning an immutable String.',
      checks:
        'Written lifetime table correctly identifies creation point, owner, and end of life for each object. C++ returns owned containers by value with zero manual new/delete; Java explains why nulling one alias does not free a still-reachable object.',
      hint: 'In Java, garbage collection prevents dangling pointers, NOT logical aliasing bugs or retained-reference memory leaks.',
    },
    recallPrompts: [
      {
        prompt: 'Why is returning a reference or pointer to a local stack variable broken in C++?',
        answer: 'The local object lifetime ends when its function returns, leaving the caller holding a dangling alias whose read or write is undefined behavior.',
      },
      {
        prompt: 'Does Java garbage collection eliminate memory leaks completely?',
        answer: 'No. If an unused object remains reachable from a static field, long-lived list, or cache map, the GC cannot reclaim it.',
      },
    ],
    evidenceCriteria: [
      'Diagrams frame lifetime vs heap/container ownership clearly.',
      'Explains why RAII (C++) and GC reachability (Java) prevent different classes of bugs.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Review object lifetime and ownership models',
        durationMinutes: 15,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-learncpp-12-7',
            exactSection: '12.7',
            purpose: 'Study C++ lifetime risks with raw addresses.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-learncpp-16-2',
            exactSection: '16.2',
            purpose: 'Use owning standard containers instead of raw heap buffers.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-devjava-oop',
            exactSection: 'OOP Concepts',
            purpose: 'Understand Java object identity and GC-managed heap allocation.',
            variant: 'java',
          },
        ],
        instructions: 'Compare automatic stack frames, RAII containers in C++, and reachability-based GC in Java.',
        observableCriteria: 'States one safety property guaranteed and one NOT guaranteed by their track model.',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Complete a 3-object lifetime table',
        durationMinutes: 10,
        required: true,
        instructions: 'For one local primitive, one dynamic list/vector, and one shared alias, record where it lives, who owns it, and when it becomes unreachable/destroyed.',
        observableCriteria: 'Every row names creation, owner, and termination event correctly.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Implement the safe-return vs aliasing demo',
        durationMinutes: 15,
        required: true,
        instructions: 'C++: build a function returning std::vector<int> by value and verify contents survive return. Java: alias a StringBuilder, null one variable, mutate via the second, and assert the update.',
        observableCriteria: 'Runs cleanly with zero manual leaks or dangling references.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Spot one aliasing bug in a nested list copy',
        durationMinutes: 10,
        required: true,
        instructions: 'Demonstrate that copying an outer list of mutable lists shares the inner rows (shallow copy), then fix it with an explicit per-row copy.',
        observableCriteria: 'Mutating row 0 in the copy no longer modifies row 0 in the original.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall dangling aliases and GC leaks',
        durationMinutes: 5,
        required: true,
        instructions: 'Answer both recall prompts aloud.',
        observableCriteria: 'Explains lifetime end vs reachability clearly.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Record shallow-vs-deep copy trap for recursion/DP',
        durationMinutes: 5,
        required: true,
        instructions: 'Write a 2-line reminder to copy inner containers before mutating shared snapshots (especially in backtracking).',
        observableCriteria: 'Reminder saved in notes.',
      },
    ],
  },

  // Lesson 18 — mod.lang.memory-collections / obj.lang.collections
  {
    id: 'les.lang.collections.standard-containers',
    moduleId: 'mod.lang.memory-collections',
    title: 'Standard Collections: Dynamic Lists, Maps, Sets, Stacks & Queues',
    objective: 'Select the right standard collection by access pattern, complexity, and safe lookup semantics.',
    objectiveIds: ['obj.lang.collections'],
    applicableVariants: CPP_AND_JAVA,
    resourceAssignments: [
      {
        resourceId: 'res-usaco-intro-ds',
        exactSection: 'Bronze / Intro to DS',
        purpose: 'C++ overview of vector, pair, map, and tuple operations.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-learncpp-16-3',
        exactSection: '16.3',
        purpose: 'Prevent unsigned size_t underflow bugs in C++ vector loops.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-ms-cpp-unordered-map',
        exactSection: 'unordered_map',
        purpose: 'C++ hash map lookup semantics (find vs operator[]).',
        variant: 'cpp',
      },
      {
        resourceId: 'res-ms-cpp-stack',
        exactSection: 'stack',
        purpose: 'C++ LIFO container operations and empty checks.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-ms-cpp-queue',
        exactSection: 'queue',
        purpose: 'C++ FIFO container operations and empty checks.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-devjava-collections',
        exactSection: 'API / Collections Framework',
        purpose: 'Primary free Java Collections guide (List, Map, Set, Deque).',
        variant: 'java',
      },
      {
        resourceId: 'res-oracle-jdk21-hashmap',
        exactSection: 'java.util.HashMap',
        purpose: 'Official HashMap contract including getOrDefault and average O(1) lookup.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Build a word-frequency and undo/FIFO demo using standard collections in your track. C++: std::vector, std::unordered_map (using find() or contains() for read-only queries so missing keys are NOT inserted!), std::unordered_set/set, std::stack, std::queue. Java: ArrayList, HashMap (using getOrDefault() rather than null unboxing!), HashSet, ArrayDeque as both stack (push/pop) and queue (offer/poll). Print expected average time complexity beside each operation.',
      checks:
        'Looking up a missing word returns 0 and leaves map size unchanged. Calling pop/poll/front/top on an empty stack/queue is guarded cleanly. Repeating duplicate tokens increments counts accurately and deduplicates inside the set.',
      hint: 'In C++, map[missing] silently inserts a default 0 entry; in Java, unboxing map.get(missing) to int throws NullPointerException.',
    },
    recallPrompts: [
      {
        prompt: 'What subtle bug does a missing-key lookup trigger in C++ unordered_map::operator[] vs Java HashMap::get?',
        answer: 'C++ operator[] silently inserts the missing key with value 0 (mutating the map); Java get() returns null, which throws NullPointerException if unboxed directly to int.',
      },
      {
        prompt: 'Why is ArrayDeque preferred over the legacy java.util.Stack class for stacks in Java?',
        answer: 'Stack extends synchronized Vector with unnecessary locking overhead and allows random-index mutation; ArrayDeque gives fast, unsynchronized LIFO and FIFO operations.',
      },
    ],
    evidenceCriteria: [
      'Demonstrates safe missing-key lookup without accidental mutation or NullPointerException.',
      'Guards empty stack/queue reads explicitly.',
      'Matches list, map, set, stack, and queue choices to access patterns.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Study standard collection APIs for your track',
        durationMinutes: 18,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-usaco-intro-ds',
            exactSection: 'Bronze / Intro to DS',
            purpose: 'Review dynamic arrays, pairs, maps, and sets.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-learncpp-16-3',
            exactSection: '16.3',
            purpose: 'Watch out for size_t underflow in C++ vector.size() - 1.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-ms-cpp-unordered-map',
            exactSection: 'unordered_map',
            purpose: 'Verify find() vs operator[] semantics.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-devjava-collections',
            exactSection: 'API / Collections Framework',
            purpose: 'Review List, Set, Map, and Deque interfaces.',
            variant: 'java',
          },
          {
            resourceId: 'res-oracle-jdk21-hashmap',
            exactSection: 'java.util.HashMap',
            purpose: 'Verify getOrDefault, containsKey, and null handling.',
            variant: 'java',
          },
        ],
        instructions: 'Read the collection reference for your active track and build a 5-row cheat sheet comparing insert, lookup, delete, and ordering.',
        observableCriteria: 'Includes dynamic list, hash map, ordered/hash set, stack, and queue.',
      },
      {
        slug: 'learn-java-alt-list',
        kind: 'learn',
        title: 'Optional secondary guides (AlgoMaster ArrayList & HashMap)',
        durationMinutes: 15,
        required: false,
        applicableVariants: JAVA_ONLY,
        resourceRefs: [
          {
            resourceId: 'res-am-java-collections',
            exactSection: 'Collections Overview',
            purpose: 'Optional overview of Java Collections hierarchy.',
            noteWhatToSkip: 'Skip any paid video prompts; Dev.java and JDK docs cover all API details.',
            variant: 'java',
          },
          {
            resourceId: 'res-am-java-arraylist',
            exactSection: 'Collections / ArrayList',
            purpose: 'Optional ArrayList walkthrough.',
            variant: 'java',
          },
          {
            resourceId: 'res-am-java-hashmap',
            exactSection: 'Collections / HashMap',
            purpose: 'Optional HashMap walkthrough.',
            variant: 'java',
          },
        ],
        instructions: 'Optionally review these Java-specific summaries after reading Dev.java and JDK 21 HashMap docs.',
        observableCriteria: 'Skipped or notes one practical takeaway.',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Map 5 real scenarios to the right container',
        durationMinutes: 8,
        required: true,
        instructions: 'Pick the best container and explain why for: undo history, BFS frontier, unique usernames, key->count map, and indexed sequence.',
        observableCriteria: 'Correctly pairs stack, queue/deque, set, map, and dynamic array.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Build the frequency + stack/queue safety demo',
        durationMinutes: 18,
        required: true,
        instructions: 'Implement token counting, read-only missing-key lookup (asserting size does not grow), deduplication set, and guarded empty pop/poll checks.',
        observableCriteria: 'All lookup, emptiness, and duplicate-count assertions pass.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Solve LeetCode Contains Duplicate using a hash set',
        durationMinutes: 25,
        required: true,
        problemRefs: ['leetcode:contains-duplicate'],
        instructions: 'Detect duplicates in O(n) average time with early exit on the first repeat; state why sorting is an O(n log n) alternative.',
        observableCriteria: 'Handles empty, singleton, all-unique, negative, and duplicate arrays.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall lookup mutation and stack/queue guards',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Accurately contrasts C++ operator[] vs Java get().',
      },
      {
        slug: 'stretch-two-sum',
        kind: 'practice',
        title: 'Optional stretch: Two Sum with one-pass HashMap',
        durationMinutes: 25,
        required: false,
        problemRefs: ['leetcode:two-sum'],
        instructions: 'Look up complement before inserting the current index so duplicate values like [3, 3] with target 6 work safely.',
        observableCriteria: 'Returns distinct indices without reusing the same element twice.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Save container-selection and safe-lookup card',
        durationMinutes: 4,
        required: true,
        instructions: 'Finalize your 5-row list/map/set/stack/queue cheat sheet with explicit missing-key lookup rules for C++ and Java.',
        observableCriteria: 'Card notes find()/contains() (C++) and getOrDefault() (Java) plus empty pop/poll guards.',
      },
    ],
  },

  // Lesson 19 — mod.lang.oop / obj.lang.oop-essentials
  {
    id: 'les.lang.oop.encapsulation-invariants',
    moduleId: 'mod.lang.oop',
    title: 'Classes, Encapsulation, Constructors & Invariant Protection',
    objective: 'Protect domain invariants behind private state, validating constructors, and focused methods.',
    objectiveIds: ['obj.lang.oop-essentials'],
    applicableVariants: CPP_AND_JAVA,
    resourceAssignments: [
      {
        resourceId: 'res-learncpp-14-1',
        exactSection: '14.1',
        purpose: 'C++ OOP framing and data-plus-invariant design.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-learncpp-14-2',
        exactSection: '14.2',
        purpose: 'C++ classes and public/private access specifiers.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-learncpp-14-9',
        exactSection: '14.9',
        purpose: 'C++ constructors and member initializer lists.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-devjava-classes',
        exactSection: 'Classes and Objects',
        purpose: 'Java classes, constructors, private fields, and access control.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Design a Task class in your active language with private fields: id (positive integer), title (non-empty trimmed text), priority (1..5), and done (boolean, initially false). Enforce every invariant inside the constructor and inside rename()/setPriority() so callers can never create an empty title or priority 9. Provide markDone() and a read-only summary formatter.',
      checks:
        'Valid Task constructs cleanly; priority 0 or 6 throws/rejects; blank or whitespace-only title throws/rejects; negative/zero id rejects; direct field mutation from outside the class fails to compile.',
      hint: 'Keep fields private and expose behavior (markDone, setPriority) instead of raw public setters that bypass rules.',
    },
    recallPrompts: [
      {
        prompt: 'Why is exposing public setters for every private field not genuine encapsulation?',
        answer: 'Blind getters/setters still let callers break invariants or leak internal representations (like returning a mutable internal list directly).',
      },
      {
        prompt: 'What guarantee should a constructor establish before returning an object?',
        answer: 'It should either initialize the object into a completely valid state obeying all class invariants, or fail loudly before callers receive a half-built instance.',
      },
    ],
    evidenceCriteria: [
      'Prevents invalid id, blank title, and out-of-range priority at construction and update.',
      'External code cannot directly mutate private state.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Read class, access control, and constructor guides',
        durationMinutes: 15,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-learncpp-14-1',
            exactSection: '14.1',
            purpose: 'Connect OOP to invariant ownership.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-learncpp-14-2',
            exactSection: '14.2',
            purpose: 'Verify class vs struct default access in C++.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-learncpp-14-9',
            exactSection: '14.9',
            purpose: 'Use constructor initializer lists properly.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-devjava-classes',
            exactSection: 'Classes and Objects',
            purpose: 'Review Java fields, constructors, and this.',
            variant: 'java',
          },
        ],
        instructions: 'Note private vs public defaults, constructor validation, and read-only methods (const in C++).',
        observableCriteria: 'Lists the 3 invariants a Task object must never violate.',
      },
      javaOptionalSecondary(
        'res-am-java-classes',
        'Classes & Objects',
        'Optional alternate summary of Java classes and constructors.',
        10
      ),
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Audit invariants against invalid caller sequences',
        durationMinutes: 8,
        required: true,
        instructions: 'List four ways a caller could try to corrupt Task (blank title, priority 0, negative id, mutating returned reference) and how your API stops each.',
        observableCriteria: 'Every attack vector is blocked by constructor, validation, or const/immutable return.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Implement Task class with validation tests',
        durationMinutes: 20,
        required: true,
        instructions: 'Write Task plus a test driver verifying happy construction, rename/priority rejection leaving prior state intact, and markDone().',
        observableCriteria: 'All valid and invalid construction/mutation assertions pass.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Verify compiler rejects external private field access',
        durationMinutes: 6,
        required: true,
        instructions: 'Temporarily attempt to assign task.priority = 99 from main() to verify access control blocks it, then remove the line.',
        observableCriteria: 'Confirms encapsulation is enforced by the compiler.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall encapsulation and constructor contracts',
        durationMinutes: 5,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Explains real invariant protection vs boilerplate setters.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Record const/defensive-copy rule',
        durationMinutes: 6,
        required: true,
        instructions: 'Note how C++ const member functions and Java unmodifiable views prevent callers from bypassing store invariants.',
        observableCriteria: 'Rule ready for the next lesson on composition.',
      },
    ],
  },

  // Lesson 20 — mod.lang.oop / obj.lang.oop-essentials
  {
    id: 'les.lang.oop.composition-interfaces',
    moduleId: 'mod.lang.oop',
    title: 'Composition Over Inheritance, Interfaces & Value Equality',
    objective: 'Wire collaborating classes via interfaces/composition and enforce consistent equality contracts.',
    objectiveIds: ['obj.lang.oop-essentials'],
    applicableVariants: CPP_AND_JAVA,
    resourceAssignments: [
      {
        resourceId: 'res-learncpp-13-7',
        exactSection: '13.7',
        purpose: 'C++ aggregate structs and member composition.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-learncpp-14-3',
        exactSection: '14.3',
        purpose: 'C++ member functions and const read-only APIs.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-devjava-interfaces',
        exactSection: 'Interfaces',
        purpose: 'Java interfaces, polymorphism, and swappable collaborators.',
        variant: 'java',
      },
      {
        resourceId: 'res-devjava-inheritance',
        exactSection: 'Inheritance',
        purpose: 'Understand when inheritance fits vs when composition avoids brittle trees.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Build a TaskFilter / Ordering abstraction using composition rather than subclassing Task. Define a clean predicate or comparator interface (C++: callable / std::function or struct comparator implementing strict weak ordering; Java: interface TaskMatcher or Comparator<Task> + record Tag with proper equals/hashCode). Compose a TaskQuery helper accepting a matcher and returning matching tasks without exposing internal mutable lists.',
      checks:
        'Switching filters (e.g., open-only vs high-priority) requires zero changes to Task or TaskStore. Sorting ties by (priority desc, id asc) never violates irreflexivity (comp(a, a) == false). In Java, two equal Tag instances produce identical hashCode values and deduplicate inside HashSet.',
      hint: 'Ask "has-a" or "uses-a" before reaching for "is-a" inheritance; keep comparators strict (< or >), never <=.',
    },
    recallPrompts: [
      {
        prompt: 'Why must overriding equals() in Java always be paired with overriding hashCode()?',
        answer: 'Hash-based collections (HashMap, HashSet) bucket keys by hashCode first; two equal objects with different hash codes disappear into different buckets.',
      },
      {
        prompt: 'Why does composition usually age better than a deep inheritance hierarchy?',
        answer: 'Composition keeps collaborators small, explicit, and swappable at runtime without coupling subclasses to fragile base-class state changes.',
      },
    ],
    evidenceCriteria: [
      'Uses composition + interface/comparator to add filtering without editing Task.',
      'Verifies strict weak ordering (ties return false for equal keys) or Java equals/hashCode consistency.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Read composition, interface, and equality references',
        durationMinutes: 15,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-learncpp-13-7',
            exactSection: '13.7',
            purpose: 'Review composing structs/classes cleanly in C++.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-learncpp-14-3',
            exactSection: '14.3',
            purpose: 'Design cohesive const member functions.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-devjava-interfaces',
            exactSection: 'Interfaces',
            purpose: 'Define behavioral contracts in Java.',
            variant: 'java',
          },
          {
            resourceId: 'res-devjava-inheritance',
            exactSection: 'Inheritance',
            purpose: 'Check inheritance limits and equals/hashCode implications.',
            variant: 'java',
          },
        ],
        instructions: 'Compare "is-a" subclassing with "uses-a" interface injection and verify strict-ordering/hashCode rules.',
        observableCriteria: 'Explains one flaw of subclassing Task for HighPriorityTask.',
      },
      {
        slug: 'learn-java-alt-oop',
        kind: 'learn',
        title: 'Optional secondary read (AlgoMaster Interfaces & Generics)',
        durationMinutes: 12,
        required: false,
        applicableVariants: JAVA_ONLY,
        resourceRefs: [
          {
            resourceId: 'res-am-java-interfaces',
            exactSection: 'Interfaces',
            purpose: 'Optional summary of Java interfaces.',
            noteWhatToSkip: 'Skip any paid video prompts; Dev.java is primary.',
            variant: 'java',
          },
          {
            resourceId: 'res-am-java-inheritance',
            exactSection: 'Inheritance',
            purpose: 'Optional summary of inheritance basics.',
            variant: 'java',
          },
          {
            resourceId: 'res-am-java-generics',
            exactSection: 'Generics Basics',
            purpose: 'Optional primer on Comparator<T> and generic collections.',
            variant: 'java',
          },
        ],
        instructions: 'Optionally review these pages if generics or interface syntax needs reinforcement.',
        observableCriteria: 'Skipped or notes one syntax takeaway.',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Sketch TaskStore -> Matcher -> Comparator relationships',
        durationMinutes: 8,
        required: true,
        instructions: 'Draw a 3-box diagram showing Task, TaskStore, and pluggable matcher/comparator without inheritance arrows.',
        observableCriteria: 'Zero deep inheritance chains; responsibilities stay isolated.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Implement pluggable filtering, sorting, and equality checks',
        durationMinutes: 20,
        required: true,
        instructions: 'Implement two filters, a tie-breaking comparator (priority desc, id asc), and equality checks (HashSet dedup in Java / operator== & strict comparator in C++).',
        observableCriteria: 'Empty, singleton, and tied-priority tests all pass; comp(a, a) is false.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Test tie stability and missing-hashCode counterexample',
        durationMinutes: 8,
        required: true,
        instructions: 'Verify two tasks sharing priority sort deterministically by id; check what breaks if comparator used <= instead of < (do not leave buggy code).',
        observableCriteria: 'Explains why <= violates irreflexivity.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall equals/hashCode and composition trade-offs',
        durationMinutes: 5,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'States bucket-lookup failure and coupling risk cleanly.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Note interface checklist for CLI milestone',
        durationMinutes: 4,
        required: true,
        instructions: 'Identify the exact 2 classes and parser boundary you will build in the next milestone lesson.',
        observableCriteria: 'Minimal file layout sketched.',
      },
    ],
  },

  // Lesson 21 — mod.lang.oop / obj.lang.oop-essentials + obj.lang.collections
  {
    id: 'les.lang.oop.task-tracker-milestone',
    moduleId: 'mod.lang.oop',
    title: 'Milestone: Multi-Class CLI Task Tracker',
    objective: 'Ship a cohesive, testable CLI task tracker separating parsing, domain model, and collection storage.',
    objectiveIds: ['obj.lang.oop-essentials', 'obj.lang.collections'],
    applicableVariants: CPP_AND_JAVA,
    resourceAssignments: [
      {
        resourceId: 'res-learncpp-16-2',
        exactSection: '16.2',
        purpose: 'C++ owning containers for in-memory TaskStore.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-devjava-collections',
        exactSection: 'API / Collections Framework',
        purpose: 'Java Map/List/Comparator usage in TaskStore.',
        variant: 'java',
      },
      {
        resourceId: 'res-gh-markdown',
        exactSection: 'Markdown Syntax',
        purpose: 'Document reproducible build, run, and fixture test commands in README.md.',
      },
    ],
    originalExercise: {
      prompt:
        'Build a multi-file CLI task tracker (separate Task, TaskStore, CommandParser, and Main/CLI files) reading line commands from stdin: add <id> <priority> <title>, done <id>, find <id>, list (sorted by priority desc, then id asc), and quit. Reject duplicate IDs, malformed commands, and priorities outside 1..5 on stderr without partially mutating TaskStore. Look up missing IDs safely without inserting placeholder entries.',
      checks:
        'Empty list prints clean header/empty marker; out-of-order adds appear sorted; duplicate ID rejects and leaves existing task untouched; malformed command prints error to stderr and preserves store state; find 999 reports "not found" and leaves task count unchanged; fresh build reproduces README commands cleanly.',
      hint: 'Keep CommandParser returning a structured result or empty/error indicator before TaskStore is ever called, so bad input never leaks halfway into state.',
    },
    recallPrompts: [
      {
        prompt: 'Why should CommandParser and TaskStore stay independent of stdin/stdout?',
        answer: 'Keeping core logic pure and in-memory lets you run fast unit tests directly without spawning a subprocess or parsing terminal text.',
      },
      {
        prompt: 'How do you prove a rejected malformed command causes zero partial mutation?',
        answer: 'Parse and validate the complete command into typed values first, then perform a single guarded store update and assert the store snapshot matches before and after rejection.',
      },
    ],
    evidenceCriteria: [
      'Clean separation across Task, TaskStore, CommandParser, and CLI entrypoint.',
      'Deterministic stdout formatting and explicit stderr errors for invalid commands.',
      'Zero accidental insertion during missing-ID lookup.',
      'Reproducible compile/run/test commands in README.md.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Review clean CLI boundary and container contracts',
        durationMinutes: 10,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-learncpp-16-2',
            exactSection: '16.2',
            purpose: 'Verify container ownership and no raw owning new/delete.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-devjava-collections',
            exactSection: 'API / Collections Framework',
            purpose: 'Pick HashMap/TreeMap + ArrayList sorting cleanly.',
            variant: 'java',
          },
          {
            resourceId: 'res-gh-markdown',
            exactSection: 'Markdown Syntax',
            purpose: 'Format build/test steps cleanly in README.md.',
          },
        ],
        instructions: 'Confirm your exact command grammar, error-stream contract (stderr), and sorting order before opening files.',
        observableCriteria: 'Command spec table written (add, done, find, list, quit).',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Design module boundaries and failure cases',
        durationMinutes: 10,
        required: true,
        instructions: 'List the public methods of Task, TaskStore, and CommandParser, marking which layer validates IDs, priorities, and duplicates.',
        observableCriteria: 'TaskStore enforces invariants regardless of CLI caller.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Implement Task, TaskStore, CommandParser, and CLI Main',
        durationMinutes: 35,
        required: true,
        instructions: 'Write the four cohesive source files cleanly; compile warning-free (C++: -Wall -Wextra -Werror; Java: clean javac -Xlint:all).',
        observableCriteria: 'Compiles with zero warnings and handles all 5 commands.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Execute core and CLI fixture tests',
        durationMinutes: 20,
        required: true,
        instructions: 'Drive both direct store tests and piped stdin CLI tests covering empty list, sorted list, duplicate ID, malformed input, overflowing ID, and missing find.',
        observableCriteria: 'Store count unchanged after failed commands and missing find; exact deterministic output verified.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall separation of concerns and non-mutating lookup',
        durationMinutes: 8,
        required: true,
        instructions: 'Explain aloud how one bad command fails without partially mutating TaskStore and answer both recall prompts.',
        observableCriteria: 'Traces parse -> validate -> commit boundary clearly.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Document README and record clean build verification',
        durationMinutes: 7,
        required: true,
        instructions: 'Write a concise README with exact build, test, and sample stdin/stdout output; verify commands inside a clean output folder.',
        observableCriteria: 'Reproducible README verified end-to-end.',
      },
    ],
  },
];

// ==============================================================================
// 3. DEBUGGING & GIT/GITHUB (mod.swe.debugging + mod.swe.git: 5 lessons)
// ==============================================================================

const DEBUGGING_GIT_SEEDS: DraftLessonSeed[] = [
  // Lesson 22 — mod.swe.debugging / obj.swe.debugging-sanitizers
  {
    id: 'les.swe.debug.breakpoints-traces',
    moduleId: 'mod.swe.debugging',
    title: 'Systematic Fault Isolation, Breakpoints & Stack Traces',
    objective: 'Replace printf guessing with reproducible test cases, debugger breakpoints, stepping, and stack-trace reading.',
    objectiveIds: ['obj.swe.debugging-sanitizers'],
    applicableVariants: CPP_AND_JAVA,
    resourceAssignments: [
      {
        resourceId: 'res-mit-debug',
        exactSection: 'Debugging and Profiling',
        purpose: 'Structured root-cause isolation, logging, and debugger workflow.',
      },
      {
        resourceId: 'res-learncpp-3-4',
        exactSection: '3.4',
        purpose: 'C++ basic debugging tactics and narrowing down defects.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-learncpp-3-6',
        exactSection: '3.6',
        purpose: 'C++ breakpoint stepping (step into, step over, step out).',
        variant: 'cpp',
      },
      {
        resourceId: 'res-devjava-exceptions',
        exactSection: 'Exceptions',
        purpose: 'Java exception hierarchy and reading stack traces from bottom to origin.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Start from a deliberately buggy averageAboveThreshold(nums, t) helper that uses <= instead of < in its loop (off-by-one) and divides by matchCount even when 0 elements match. Reproduce the failure on a minimal input first, set a breakpoint at the loop entry, step over iterations watching index and matchCount, inspect the crash frame/stack trace, record root cause in 2 lines, fix both bugs, and re-run the failing input.',
      checks:
        'Written bug log records: minimal repro input, observed failure/frame, root cause, exact fix, and proof run (including 0 matching elements and normal case).',
      hint: 'In Java stack traces, read the first frame belonging to your own package/file near the top of the exception cause, not library internals.',
    },
    recallPrompts: [
      {
        prompt: 'What is the difference between Step Over, Step Into, and Step Out in a debugger?',
        answer: 'Step Over executes the current line including helper calls without entering them; Step Into pauses on the first line inside the called function; Step Out finishes the current function and pauses back at its caller.',
      },
      {
        prompt: 'Why should you capture a minimal failing input before editing any code?',
        answer: 'A tiny deterministic repro lets you inspect exact state quickly and proves after the fix that the specific root cause is gone rather than hidden.',
      },
    ],
    evidenceCriteria: [
      'Sets a breakpoint and steps through loop state inspecting index and accumulator.',
      'Records one complete repro -> diagnostic/stack trace -> root cause -> fix log.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Study debugger stepping and stack-trace reading',
        durationMinutes: 15,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-mit-debug',
            exactSection: 'Debugging and Profiling',
            purpose: 'Frame debugging as hypothesis testing with minimal reproductions.',
          },
          {
            resourceId: 'res-learncpp-3-4',
            exactSection: '3.4',
            purpose: 'Learn binary-search defect isolation tactics.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-learncpp-3-6',
            exactSection: '3.6',
            purpose: 'Learn breakpoint stepping actions in a C++ debugger.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-devjava-exceptions',
            exactSection: 'Exceptions',
            purpose: 'Learn how JVM exception traces expose call stacks.',
            variant: 'java',
          },
        ],
        instructions: 'Review the debugging notes for your track and confirm your local debugger (gdb/lldb or IDE/jdb) can pause on a breakpoint.',
        observableCriteria: 'Debugger launches and halts on line 1 of main().',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Write a hypothesis before stepping',
        durationMinutes: 6,
        required: true,
        instructions: 'Predict which variable goes wrong first on input [1, 5, 2], threshold 9, before launching the debugger.',
        observableCriteria: 'Written prediction names loop index and matchCount.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Reproduce, step, capture trace, and fix the buggy helper',
        durationMinutes: 18,
        required: true,
        instructions: 'Compile with debug symbols (-g for C++ / default javac -g for Java), step through the final iteration watching the crash frame, then fix both defects.',
        observableCriteria: 'Reproduces exact fault first, then passes [1, 5, 2] threshold 9 and threshold 2.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Verify a second edge case using a conditional/loop check',
        durationMinutes: 8,
        required: true,
        instructions: 'Test empty input [] and single-element [10] with threshold 5; confirm zero off-by-one reads.',
        observableCriteria: 'All three inputs match expected behavior with no unhandled crash.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall stepping commands and repro discipline',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Accurately distinguishes Step Over/Into/Out.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Save a 4-line bug-log template',
        durationMinutes: 4,
        required: true,
        instructions: 'Template fields: Minimal repro, Observed output/frame, Root cause, Fix + regression check.',
        observableCriteria: 'Template saved for DSA mistake tracking.',
      },
    ],
  },

  // Lesson 23 — mod.swe.debugging / obj.swe.debugging-sanitizers
  {
    id: 'les.swe.debug.sanitizers-bounds',
    moduleId: 'mod.swe.debugging',
    title: 'Runtime Safety Checks: C++ ASan/UBSan & Java Bounds/Null Diagnostics',
    objective: 'Catch memory, overflow, bounds, and null defects deterministically with compiler/runtime diagnostics.',
    objectiveIds: ['obj.swe.debugging-sanitizers'],
    applicableVariants: CPP_AND_JAVA,
    resourceAssignments: [
      {
        resourceId: 'res-mit-debug',
        exactSection: 'Debugging and Profiling',
        purpose: 'Understand dynamic instrumentation and runtime verification tools.',
      },
      {
        resourceId: 'res-learncpp-16-3',
        exactSection: '16.3',
        purpose: 'Prevent C++ unsigned subtraction and subscript bugs.',
        variant: 'cpp',
      },
      {
        resourceId: 'res-devjava-exceptions',
        exactSection: 'Exceptions',
        purpose: 'Understand IndexOutOfBoundsException, NullPointerException, and defensive guards.',
        variant: 'java',
      },
    ],
    originalExercise: {
      prompt:
        'Reproduce and diagnose two runtime safety bugs separately in your track. C++: compile with -O0 -g -fno-omit-frame-pointer -fsanitize=address,undefined; trigger (a) an out-of-bounds read/write on a 2-element vector/array using a runtime index 2 and (b) signed integer overflow adding 1 to a runtime INT_MAX; read the ASan/UBSan reports and fix both. Java: trigger (a) IndexOutOfBoundsException on a 2-element List/array at runtime index 2 and (b) NullPointerException when reading .length() on a null String (plus observe Math.addExact(Integer.MAX_VALUE, 1) throwing ArithmeticException); inspect the JDK helpful NPE/bounds message and guard both.',
      checks:
        'Captures both raw diagnostic excerpts before fixing. After fixing with explicit bounds/null checks and wide/checked arithmetic, re-runs produce zero sanitizer findings and zero unhandled exceptions across empty, valid, and boundary inputs.',
      hint: 'Pass the offending index or INT_MAX from runtime input/variables so the compiler does not fold away the failing operation; remember sanitizers observe only executed paths.',
    },
    recallPrompts: [
      {
        prompt: 'Does a clean ASan/UBSan run prove a C++ program has zero memory bugs on all possible inputs?',
        answer: 'No. Sanitizers instrument execution dynamically; they catch defects only along code paths and inputs that your test run actually executes.',
      },
      {
        prompt: 'Why is silent signed integer overflow dangerous compared to Java Math.addExact?',
        answer: 'In C++, signed overflow is undefined behavior (optimizers may assume it never happens). In Java, standard + wraps silently, whereas Math.addExact throws ArithmeticException immediately.',
      },
    ],
    evidenceCriteria: [
      'Triggers and reads two distinct runtime safety diagnostics (bounds + overflow/null).',
      'Fixes root causes and re-verifies cleanly with zero sanitizer findings or crashes.',
      'States the coverage limit of dynamic instrumentation accurately.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Review runtime diagnostics and sanitizer flags',
        durationMinutes: 12,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-mit-debug',
            exactSection: 'Debugging and Profiling',
            purpose: 'Connect static analysis vs dynamic runtime checkers.',
          },
          {
            resourceId: 'res-learncpp-16-3',
            exactSection: '16.3',
            purpose: 'Catch C++ vector size_t underflow pitfalls.',
            variant: 'cpp',
          },
          {
            resourceId: 'res-devjava-exceptions',
            exactSection: 'Exceptions',
            purpose: 'Read helpful JVM exception messages and guards.',
            variant: 'java',
          },
        ],
        instructions: 'Note your track diagnostic command (C++ sanitizer flags or Java Math.addExact + helpful NPE messages).',
        observableCriteria: 'Correctly names flags/guards matching the active toolchain.',
      },
      javaOptionalSecondary(
        'res-am-java-exceptions',
        'Exceptions',
        'Optional secondary Java overview of runtime exceptions.',
        10
      ),
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Contrast silent corruption vs fail-fast errors',
        durationMinutes: 8,
        required: true,
        instructions: 'Explain why an uninstrumented C++ out-of-bounds read can appear to "work" locally yet crash on the judge or under -O2.',
        observableCriteria: 'Mentions undefined behavior and unexercised code paths.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Trigger, inspect, and fix two safety faults',
        durationMinutes: 20,
        required: true,
        instructions: 'Run each failing case separately (never mask both behind the first crash), copy the exact origin line, then patch with explicit bounds/null/overflow checks.',
        observableCriteria: 'Both diagnostics captured; patched build exits 0 with clean output.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Add a boundary fixture (empty, index == size, MAX_VALUE)',
        durationMinutes: 8,
        required: true,
        instructions: 'Re-run your patched program against empty container, index equal to size, negative index, and max-int edge values.',
        observableCriteria: 'Clean handling across all four boundary inputs.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall sanitizer coverage limits and overflow rules',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Explicitly notes sanitizers only inspect executed paths.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Save a default safety compile flag snippet',
        durationMinutes: 3,
        required: true,
        instructions: 'Pin your safe compile flags (C++: -Wall -Wextra -g -fsanitize=address,undefined; Java: -Xlint:all) for future DSA drills.',
        observableCriteria: 'Saved alongside JDK/compiler commands.',
      },
    ],
  },

  // Lesson 24 — mod.swe.git / obj.swe.git-github
  {
    id: 'les.swe.git.snapshots-staging',
    moduleId: 'mod.swe.git',
    title: 'Working Tree, Staging Area & Commit Snapshots',
    objective: 'Control exactly what goes into each commit by inspecting working, staged, and HEAD states separately.',
    objectiveIds: ['obj.swe.git-github'],
    applicableVariants: CPP_AND_JAVA,
    resourceAssignments: [
      {
        resourceId: 'res-pro-git-2-1',
        exactSection: '2.1',
        purpose: 'Initialize a local Git repository safely.',
      },
      {
        resourceId: 'res-pro-git-2-2',
        exactSection: '2.2',
        purpose: 'Master status, staging area (index), diff, and clean commits.',
      },
      {
        resourceId: 'res-mit-git',
        exactSection: 'Version Control and Git',
        purpose: 'Connect Git data model (snapshots, commits, HEAD) to everyday commands.',
      },
      {
        resourceId: 'res-gh-setup-git',
        exactSection: 'Git Basics',
        purpose: 'Configure user.name and user.email before recording commits.',
      },
    ],
    originalExercise: {
      prompt:
        'Create a fresh sandbox repo (git init) and commit notes.txt containing "Draft". Next, edit notes.txt to "Ready", run git add notes.txt, and edit notes.txt again to "Ready for review" without re-staging. Now compare git diff (working vs staged), git diff --cached (staged vs HEAD), and git status --short. Commit with a clear imperative message, then verify git show HEAD:notes.txt equals "Ready" while the working file still says "Ready for review".',
      checks:
        'Before commit, git diff --cached shows "+Ready" and git diff shows "+Ready for review". After commit, git show HEAD:notes.txt prints "Ready", working copy remains "Ready for review", and git status --short reports " M notes.txt".',
      hint: 'Git commits whatever is frozen in the staging area (index), not un-staged edits sitting in your editor.',
    },
    recallPrompts: [
      {
        prompt: 'What exact comparison does git diff show vs git diff --cached (or --staged)?',
        answer: 'git diff compares your working tree against the staging area; git diff --cached compares the staging area against the last commit (HEAD).',
      },
      {
        prompt: 'When git status --short prints " M file.txt" (leading space before M), what does that mean?',
        answer: 'The file has unstaged modifications in the working tree that differ from the index/HEAD; the left column is staged state and the right column is unstaged state.',
      },
    ],
    evidenceCriteria: [
      'Demonstrates three distinct simultaneous states of one file (HEAD, staged, working).',
      'Reviews git diff --cached and git diff --check before committing.',
      'Uses concise, focused commit messages.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Read Pro Git 2.1-2.2 and MIT Git mental model',
        durationMinutes: 15,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-pro-git-2-1',
            exactSection: '2.1',
            purpose: 'Initialize a fresh local repo.',
          },
          {
            resourceId: 'res-pro-git-2-2',
            exactSection: '2.2',
            purpose: 'Understand untracked, modified, staged, and committed states.',
          },
          {
            resourceId: 'res-mit-git',
            exactSection: 'Version Control and Git',
            purpose: 'Ground snapshot semantics in clear terminology.',
          },
          {
            resourceId: 'res-gh-setup-git',
            exactSection: 'Git Basics',
            purpose: 'Verify local Git author config.',
          },
        ],
        instructions: 'Read the three-tree mental model (working directory, staging area, repository) and confirm git config user.name/user.email are set.',
        observableCriteria: 'Explains why Git stores snapshots instead of isolated line diffs.',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Sketch the three states of notes.txt',
        durationMinutes: 6,
        required: true,
        instructions: 'Draw three labeled columns (HEAD, Index/Staged, Working Tree) showing "Draft", "Ready", and "Ready for review".',
        observableCriteria: 'Correctly maps git diff and git diff --cached arrows between columns.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Execute the three-state snapshot lab',
        durationMinutes: 15,
        required: true,
        instructions: 'Run the exact notes.txt sequence above in a temporary practice folder, inspecting both diffs and running git diff --cached --check before committing.',
        observableCriteria: 'git show HEAD:notes.txt prints "Ready" while disk reads "Ready for review".',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Practice git restore --staged and clean inspection',
        durationMinutes: 8,
        required: true,
        instructions: 'Stage a throwaway edit, unstage it with git restore --staged, verify the edit stays in the working tree, then inspect git log --oneline -n 5.',
        observableCriteria: 'File edits are preserved while index returns to HEAD.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall git diff vs --cached and status columns',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Accurate comparison pairs for both commands.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Save a pre-commit 3-command routine',
        durationMinutes: 2,
        required: true,
        instructions: 'Note: git status --short -> git diff --cached -> git diff --cached --check before every commit.',
        observableCriteria: 'Routine recorded in notes.',
      },
    ],
  },

  // Lesson 25 — mod.swe.git / obj.swe.git-github
  {
    id: 'les.swe.git.branches-prs-conflicts',
    moduleId: 'mod.swe.git',
    title: 'Feature Branches, Pull Requests & Merge Conflict Resolution',
    objective: 'Run a complete branch -> commit -> push -> PR -> merge cycle and resolve a deliberate merge conflict cleanly.',
    objectiveIds: ['obj.swe.git-github'],
    applicableVariants: CPP_AND_JAVA,
    resourceAssignments: [
      {
        resourceId: 'res-pro-git-3-1',
        exactSection: '3.1',
        purpose: 'Understand branches as lightweight movable pointers and HEAD.',
      },
      {
        resourceId: 'res-pro-git-3-2',
        exactSection: '3.2',
        purpose: 'Create feature branches, merge, and resolve conflict markers.',
      },
      {
        resourceId: 'res-gh-skills-intro',
        exactSection: 'Interactive repo',
        purpose: 'Free account hands-on GitHub branch, commit, PR, and merge exercise.',
      },
      {
        resourceId: 'res-gh-prs',
        exactSection: 'Pull Requests Reference',
        purpose: 'Authoritative GitHub PR review and merge reference.',
      },
      {
        resourceId: 'res-gh-pushing',
        exactSection: 'Using Git',
        purpose: 'Push local feature branches to origin safely.',
      },
    ],
    originalExercise: {
      prompt:
        'Part A (local conflict drill): in a sandbox repo, create branch feat/greeting from main; edit the same line of greet.txt differently on main and feat/greeting; commit both; merge feat/greeting into main; inspect conflict markers (<<<<<<<, =======, >>>>>>>), resolve intentionally, verify zero markers remain (grep or visual check), stage, and complete the merge commit. Part B (GitHub PR cycle): complete the interactive branch -> commit -> PR -> merge flow in GitHub Skills: Introduction to GitHub (or your own sandbox remote repo) with a concise PR description.',
      checks:
        'Local git log --graph --oneline shows the merge commit joining both branches and zero conflict markers left in tracked files. GitHub repo shows one closed/merged pull request with a descriptive commit message and review note.',
      hint: 'Never commit files containing <<<<<<< or >>>>>>> markers; run git status and your program tests again after resolving any conflict.',
    },
    recallPrompts: [
      {
        prompt: 'What is a Git branch under the hood, and what does HEAD point to?',
        answer: 'A branch is a lightweight pointer to a specific commit; HEAD usually points to the currently checked-out branch name.',
      },
      {
        prompt: 'After manually removing conflict markers from a file, what two steps finish a paused git merge?',
        answer: 'Re-run checks/tests, stage the resolved file with git add <file>, and run git commit to record the merge commit.',
      },
    ],
    evidenceCriteria: [
      'Resolves a deliberate merge conflict locally with zero leftover conflict markers.',
      'Completes one remote branch -> push -> pull request -> merge cycle.',
      'Inspects git log --graph --oneline to verify branch history.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Read Pro Git 3.1-3.2 and GitHub PR docs',
        durationMinutes: 15,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-pro-git-3-1',
            exactSection: '3.1',
            purpose: 'Understand branch pointers and HEAD.',
          },
          {
            resourceId: 'res-pro-git-3-2',
            exactSection: '3.2',
            purpose: 'Contrast fast-forward vs 3-way merge and conflict resolution.',
          },
          {
            resourceId: 'res-gh-prs',
            exactSection: 'Pull Requests Reference',
            purpose: 'Learn how PR diffs, reviews, and merges work on GitHub.',
          },
          {
            resourceId: 'res-gh-pushing',
            exactSection: 'Using Git',
            purpose: 'Confirm git push -u origin <branch> usage.',
          },
        ],
        instructions: 'Read how fast-forward differs from 3-way merge and how GitHub PRs compare a topic branch against main.',
        observableCriteria: 'Explains why feature branches protect main.',
      },
      {
        slug: 'learn-branching-sandbox',
        kind: 'learn',
        title: 'Optional visual practice (Learn Git Branching)',
        durationMinutes: 15,
        required: false,
        resourceRefs: [
          {
            resourceId: 'res-learn-git-branching',
            exactSection: 'Interactive levels',
            purpose: 'Visual commit-graph sandbox for branching and merging (no login).',
          },
          {
            resourceId: 'res-gh-skills-catalog',
            exactSection: 'Catalog',
            purpose: 'Browse optional short GitHub workflow exercises.',
          },
        ],
        instructions: 'Play through the first 3 intro levels if commit-graph pointers feel fuzzy.',
        observableCriteria: 'Optional sandbox complete or skipped cleanly.',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Trace fast-forward vs conflict 3-way merge',
        durationMinutes: 6,
        required: true,
        instructions: 'Sketch two tiny commit graphs: one where main has not moved since branching, and one where both main and feat edited the same line.',
        observableCriteria: 'Correctly labels fast-forward vs conflict.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Trigger and resolve a local merge conflict',
        durationMinutes: 15,
        required: true,
        instructions: 'Perform Part A in your local sandbox repo, remove all markers cleanly, verify with grep/diff, and finish the merge commit.',
        observableCriteria: 'git log --graph --oneline shows merge commit; zero conflict markers remain.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Run a full GitHub branch -> PR -> merge cycle',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-gh-skills-intro',
            exactSection: 'Interactive repo',
            purpose: 'Execute hands-on branch, commit, PR, and merge steps (free GitHub account).',
          },
          {
            resourceId: 'res-gh-hello-world',
            exactSection: 'Using GitHub / Hello World',
            purpose: 'Step-by-step alternate walkthrough if bot workflow is unavailable.',
          },
        ],
        instructions: 'Complete the branch -> commit -> open PR -> review diff -> merge flow and pull main locally.',
        observableCriteria: 'One merged PR visible with concise summary and clean diff.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall branch pointers and merge completion steps',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts aloud.',
        observableCriteria: 'Accurately explains HEAD and git add + git commit after conflict edit.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Note safe abort command (git merge --abort)',
        durationMinutes: 3,
        required: true,
        instructions: 'Record git merge --abort and why to avoid force-pushing shared branches.',
        observableCriteria: 'Recovery note saved.',
      },
    ],
  },

  // Lesson 26 — mod.swe.git / obj.swe.git-github
  {
    id: 'les.swe.git.reproducible-readme',
    moduleId: 'mod.swe.git',
    title: '.gitignore, Clean Checkouts & Reproducible Repository READMEs',
    objective: 'Publish a tidy repository excluding build artifacts and verifiable from a fresh clone using README commands alone.',
    objectiveIds: ['obj.swe.git-github'],
    applicableVariants: CPP_AND_JAVA,
    resourceAssignments: [
      {
        resourceId: 'res-pro-git-2-2',
        exactSection: '2.2',
        purpose: 'Apply .gitignore rules before staging compiled binaries or caches.',
      },
      {
        resourceId: 'res-gh-repo-quickstart',
        exactSection: 'Repositories Quickstart',
        purpose: 'Initialize a clean GitHub repository with README and sensible defaults.',
      },
      {
        resourceId: 'res-gh-markdown',
        exactSection: 'Markdown Syntax',
        purpose: 'Write clear headings, code blocks, and sample I/O in README.md.',
      },
      {
        resourceId: 'res-gh-about-git',
        exactSection: 'Using Git',
        purpose: 'Confirm local clone/push workflow for clean-checkout verification.',
      },
    ],
    originalExercise: {
      prompt:
        'Package your CLI task tracker (or Foundations CLI stats utility) in a clean Git repository. Add a .gitignore excluding compiled outputs (*.class, out/, *.o, a.out, build/, .DS_Store) and IDE metadata, plus a concise README.md containing: purpose, prerequisites (exact compiler/JDK version), exact build command, exact test/sample-input command, and expected output. Clone the repo into a brand-new sibling folder and follow README.md verbatim.',
      checks:
        'git ls-files lists zero compiled binaries or secrets; git status is clean right after rebuilding inside the fresh clone; every command pasted verbatim from README.md succeeds with matching sample output.',
      hint: 'If a binary was already committed before adding .gitignore, ignore rules will not untrack it until you run git rm --cached <file>.',
    },
    recallPrompts: [
      {
        prompt: 'Why should compiled binaries (*.class, build outputs) and local secrets stay out of Git history?',
        answer: 'Binaries bloat diffs and break across OS/architectures (they are regenerated from source); committed secrets expose credentials permanently in history.',
      },
      {
        prompt: 'Why does testing from a fresh clone catch bugs your working directory hides?',
        answer: 'Your original folder may hold untracked helper files, cached build outputs, or missing README steps that a teammate or reviewer will not have.',
      },
    ],
    evidenceCriteria: [
      '.gitignore keeps rebuild outputs out of git status.',
      'git ls-files contains zero binaries, caches, or credentials.',
      'Every README command reproduces verbatim inside a fresh clone.',
    ],
    tasks: [
      {
        slug: 'learn',
        kind: 'learn',
        title: 'Review .gitignore, repo quickstart, and Markdown syntax',
        durationMinutes: 12,
        required: true,
        resourceRefs: [
          {
            resourceId: 'res-pro-git-2-2',
            exactSection: '2.2',
            purpose: 'Verify .gitignore glob patterns and untracked filtering.',
          },
          {
            resourceId: 'res-gh-repo-quickstart',
            exactSection: 'Repositories Quickstart',
            purpose: 'Confirm tidy repository structure and README baseline.',
          },
          {
            resourceId: 'res-gh-markdown',
            exactSection: 'Markdown Syntax',
            purpose: 'Format fenced shell commands and sample outputs clearly.',
          },
          {
            resourceId: 'res-gh-about-git',
            exactSection: 'Using Git',
            purpose: 'Confirm clone/status verification steps.',
          },
        ],
        instructions: 'Note what belongs in source control vs build artifacts, and check Markdown fenced code blocks.',
        observableCriteria: 'Lists at least 4 entries that must be excluded in .gitignore.',
      },
      {
        slug: 'understand',
        kind: 'understand',
        title: 'Audit an existing practice folder for tracked junk',
        durationMinutes: 6,
        required: true,
        instructions: 'Run git ls-files on your project and flag any .class, out/, binary, editor folder, or untracked dependency assumption.',
        observableCriteria: 'Zero secrets/binaries remain in the planned commit list.',
      },
      {
        slug: 'implement',
        kind: 'implement',
        title: 'Add .gitignore and reproducible README.md',
        durationMinutes: 15,
        required: true,
        instructions: 'Write .gitignore matching your language track and a crisp README covering prerequisites, build, run, sample input/output, and tests.',
        observableCriteria: 'git status ignores rebuilt outputs cleanly after compiling.',
      },
      {
        slug: 'practice',
        kind: 'practice',
        title: 'Verify verbatim README commands in a fresh clone',
        durationMinutes: 12,
        required: true,
        instructions: 'Clone your repo to a separate temp folder, run every README command copy-pasted verbatim, confirm output matches, and verify git status stays clean.',
        observableCriteria: 'Zero undocumented steps needed; fix any gap immediately in a follow-up commit.',
      },
      {
        slug: 'recall',
        kind: 'recall',
        title: 'Recall .gitignore and fresh-clone checks',
        durationMinutes: 4,
        required: true,
        instructions: 'Answer both recall prompts aloud.',
        observableCriteria: 'Notes git rm --cached and hidden local-state risks.',
      },
      {
        slug: 'revise',
        kind: 'revise',
        title: 'Save a repository-publishing checklist',
        durationMinutes: 3,
        required: true,
        instructions: 'Keep this 4-item checklist for future portfolio repos: .gitignore first, zero secrets, tested README from fresh clone, clean commit log.',
        observableCriteria: 'Checklist saved for Backend and Portfolio modules.',
      },
    ],
  },
];

// ==============================================================================
// ASSEMBLE LESSONS, TASKS & MODULES
// ==============================================================================

const ALL_BUILT = [
  ...JAVA_FOUNDATIONS_SEEDS,
  ...SHARED_DEPTH_SEEDS,
  ...DEBUGGING_GIT_SEEDS,
].map(buildLesson);

export const LANG_SWE_LESSONS: readonly CurriculumLesson[] = Object.freeze(
  ALL_BUILT.map(entry => entry.lesson)
);

export const LANG_SWE_TASKS: readonly CurriculumTask[] = Object.freeze(
  ALL_BUILT.flatMap(entry => entry.tasks)
);

function sumModuleMinutes(moduleId: string): number {
  return LANG_SWE_LESSONS
    .filter(lesson => lesson.moduleId === moduleId)
    .reduce((sum, lesson) => sum + lesson.estimatedMinutes, 0);
}

function moduleLessonIds(moduleId: string): string[] {
  return LANG_SWE_LESSONS
    .filter(lesson => lesson.moduleId === moduleId)
    .map(lesson => lesson.id);
}

export const LANG_SWE_MODULES: readonly CurriculumModule[] = Object.freeze([
  {
    id: 'mod.lang.foundations.java',
    domain: 'lang',
    title: 'Java Foundations Track (Guided Lessons + Readiness Gate)',
    topicIds: [
      'obj.lang.program-execution',
      'obj.lang.variables-types-io',
      'obj.lang.control-flow',
      'obj.lang.loops-invariants',
      'obj.lang.functions-scope',
      'obj.lang.arrays-strings-matrices',
      'obj.lang.readiness-check',
    ],
    objectives: [
      'Compile and run standalone and packaged Java programs from the command line.',
      'Write overflow-safe, bounds-safe conditionals, loops, methods, arrays, strings, and 2D matrices.',
      'Pass the 35-minute blank-editor CLI statistics readiness gate before starting DSA.',
    ],
    prerequisiteModuleIds: [],
    originalIntro:
      'Original Java Foundations track aligned 1:1 with the shared Foundations conceptual objectives. Free Oracle Dev.java tutorials serve as the primary reading; AlgoMaster Java links appear strictly as optional secondary walkthroughs.',
    lessonIds: moduleLessonIds('mod.lang.foundations.java'),
    expectedMinutes: sumModuleMinutes('mod.lang.foundations.java'),
    completionCriteria: [
      'All 14 guided lessons completed with passing edge-case checks.',
      'CLI statistics readiness utility built from a blank editor in <= 35 minutes with reproducible README.',
      'Explains javac -> bytecode -> JVM execution and loop invariants without notes.',
    ],
    nextModuleIds: ['mod.swe.debugging', 'mod.lang.memory-collections', 'mod.swe.git'],
    isGuided: true,
  },
  {
    id: 'mod.lang.memory-collections',
    domain: 'lang',
    title: 'References, Lifetime & Standard Collections (C++ & Java Shared Depth)',
    topicIds: ['obj.lang.memory-references', 'obj.lang.collections'],
    objectives: [
      'Distinguish copies from aliases and reason about stack/heap lifetime in C++ and Java.',
      'Choose dynamic lists, maps, sets, stacks, and queues with safe lookup and emptiness guards.',
    ],
    prerequisiteModuleIds: [],
    originalIntro:
      'Shared conceptual bridge between Foundations and DSA. Every lesson carries side-by-side guidance for C++ (references, pointers, const, std::vector, std::unordered_map) and Java (object references, GC reachability, ArrayList, HashMap, ArrayDeque).',
    lessonIds: moduleLessonIds('mod.lang.memory-collections'),
    expectedMinutes: sumModuleMinutes('mod.lang.memory-collections'),
    completionCriteria: [
      'Demonstrates copy vs mutating alias behavior and safe read-only borrowing.',
      'Performs map lookups without accidental insertion (C++) or null unboxing (Java).',
    ],
    nextModuleIds: ['mod.lang.oop'],
    isGuided: true,
  },
  {
    id: 'mod.lang.oop',
    domain: 'lang',
    title: 'OOP Essentials, Composition & CLI Task Tracker Milestone',
    topicIds: ['obj.lang.oop-essentials', 'obj.lang.collections'],
    objectives: [
      'Protect class invariants behind private state and validating constructors.',
      'Compose collaborators cleanly via interfaces/comparators and consistent equality contracts.',
      'Ship a multi-class CLI task tracker separating parsing, domain model, and storage.',
    ],
    prerequisiteModuleIds: ['mod.lang.memory-collections'],
    originalIntro:
      'Shared C++ and Java object-design module culminating in a small multi-file CLI task tracker tested with valid, duplicate, malformed, and missing-ID fixtures.',
    lessonIds: moduleLessonIds('mod.lang.oop'),
    expectedMinutes: sumModuleMinutes('mod.lang.oop'),
    completionCriteria: [
      'Task invariants hold across construction and mutation attempts.',
      'CLI task tracker builds warning-free, avoids partial mutation on bad input, and documents clean build/test steps.',
    ],
    nextModuleIds: ['mod.swe.git'],
    isGuided: true,
  },
  {
    id: 'mod.swe.debugging',
    domain: 'swe',
    title: 'Debugging, Stepping & Runtime Safety Diagnostics',
    topicIds: ['obj.swe.debugging-sanitizers'],
    objectives: [
      'Isolate faults systematically using minimal reproductions, breakpoints, stepping, and stack traces.',
      'Catch out-of-bounds, null, and overflow defects with ASan/UBSan (C++) or JVM diagnostics and Math.addExact (Java).',
    ],
    prerequisiteModuleIds: [],
    originalIntro:
      'Hands-on debugging module pairing disciplined hypothesis-driven fault isolation with C++ ASan/UBSan flags and Java debugger/exception inspection.',
    lessonIds: moduleLessonIds('mod.swe.debugging'),
    expectedMinutes: sumModuleMinutes('mod.swe.debugging'),
    completionCriteria: [
      'Logs reproduced diagnostics, root causes, and verified fixes for off-by-one and runtime safety bugs.',
      'States why dynamic instrumentation only checks executed code paths.',
    ],
    nextModuleIds: [],
    isGuided: true,
  },
  {
    id: 'mod.swe.git',
    domain: 'swe',
    title: 'Git Snapshots, Pull Requests, Merge Conflicts & Reproducible READMEs',
    topicIds: ['obj.swe.git-github'],
    objectives: [
      'Distinguish working tree, staged index, and HEAD snapshots via git diff and git diff --cached.',
      'Execute a complete feature-branch -> PR -> merge cycle and resolve conflicts cleanly.',
      'Publish tidy repositories verified from a fresh clone with .gitignore and reproducible READMEs.',
    ],
    prerequisiteModuleIds: [],
    originalIntro:
      'Practical version-control workflow built on Pro Git, GitHub Docs, MIT Missing Semester, and GitHub Skills so learners ship clean, reproducible projects early.',
    lessonIds: moduleLessonIds('mod.swe.git'),
    expectedMinutes: sumModuleMinutes('mod.swe.git'),
    completionCriteria: [
      'Demonstrates three-state staging inspection before committing.',
      'Resolves a deliberate merge conflict with zero leftover markers and merges one GitHub PR.',
      'Reproduces documented build/test commands verbatim inside a fresh clone.',
    ],
    nextModuleIds: [],
    isGuided: true,
  },
]);

function collectUniqueResourceIds(): string[] {
  const ids = new Set<string>();
  for (const lesson of LANG_SWE_LESSONS) {
    for (const ref of lesson.resourceAssignments) {
      ids.add(ref.resourceId);
    }
  }
  for (const task of LANG_SWE_TASKS) {
    for (const ref of task.resourceRefs) {
      ids.add(ref.resourceId);
    }
  }
  return [...ids].sort();
}

function collectUniqueProblemIds(): string[] {
  const ids = new Set<string>();
  for (const task of LANG_SWE_TASKS) {
    for (const pid of task.problemRefs) {
      ids.add(pid);
    }
  }
  return [...ids].sort();
}

export const LANG_SWE_LESSON_BUNDLE: DraftLessonModuleBundle = Object.freeze({
  bundleId: 'draft.lang-swe',
  version: '1.0.0',
  generatedAt: '2026-12-20',
  trackScope: ['cpp', 'java'] as const,
  modules: LANG_SWE_MODULES,
  lessons: LANG_SWE_LESSONS,
  tasks: LANG_SWE_TASKS,
  referencedResourceIds: Object.freeze(collectUniqueResourceIds()),
  referencedProblemIds: Object.freeze(collectUniqueProblemIds()),
});
