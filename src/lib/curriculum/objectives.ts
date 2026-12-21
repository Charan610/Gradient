import type { MasteryRubric, PathId, TopicObjective } from './schema';

// ==============================================================================
// SHARED CORE TOPIC OBJECTIVES (FOUNDATIONS · INTERNSHIP-30W · PLACEMENT)
// Language-agnostic concepts with explicit cpp/java and fastapi/spring parity.
// ==============================================================================

const ALL_PATHS: PathId[] = ['foundations', 'internship-30w', 'placement'];
const INTERNSHIP_AND_PLACEMENT: PathId[] = ['internship-30w', 'placement'];
const PLACEMENT_ONLY: PathId[] = ['placement'];

function conceptRubric(criteria: string[]): MasteryRubric {
  return {
    criteria,
    independentExplanationRequired: true,
    complexityAnalysisRequired: false,
    boundaryCasesRequired: true,
    independentReattemptAllowed: true,
  };
}

function dsaRubric(criteria: string[]): MasteryRubric {
  return {
    criteria,
    independentExplanationRequired: true,
    complexityAnalysisRequired: true,
    boundaryCasesRequired: true,
    independentReattemptAllowed: true,
  };
}

export const CORE_OBJECTIVES: readonly TopicObjective[] = Object.freeze([
  // ----------------------------------------------------------------------------
  // Language & Programming Foundations (C++ / Java parity)
  // ----------------------------------------------------------------------------
  {
    id: 'obj.lang.program-execution',
    title: 'Program Execution, Compilation & Runtime Model',
    domain: 'lang',
    outcomes: [
      'Explain source code to executable/bytecode compilation, linking or class loading, and OS execution.',
      'Diagnose a syntax/compiler error vs a linker/classpath error vs a runtime failure.',
    ],
    prerequisiteIds: [],
    masteryRubric: conceptRubric([
      'Compiles and runs a minimal program from a blank editor and command line.',
      'Explains binary/compilation steps without notes.',
    ]),
    languageVariants: {
      cpp: {
        focus: 'g++/clang preprocessor, compiler, linker, and native executable.',
        exerciseHint: 'Compile hello.cpp with -std=c++17 -Wall, introduce a missing semicolon, then fix it.',
        resourceIds: ['R02', 'R03', 'R04'],
      },
      java: {
        focus: 'javac bytecode compilation, JVM execution, and class/main entry point.',
        exerciseHint: 'Compile Hello.java with javac and run with java; diagnose a mismatched class/file name.',
        resourceIds: ['R02'],
      },
    },
    requiresLanguageParity: true,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P0.01', 'P0.02', 'P0-D01'],
  },
  {
    id: 'obj.lang.variables-types-io',
    title: 'Variables, Primitive Types, Arithmetic & I/O',
    domain: 'lang',
    outcomes: [
      'Declare and explicitly initialize numeric, boolean, and character variables.',
      'Read standard input safely, avoid integer division bugs, and cast explicitly.',
    ],
    prerequisiteIds: ['obj.lang.program-execution'],
    masteryRubric: conceptRubric([
      'Handles negative numbers, zero, decimal division, and invalid input failure states.',
    ]),
    languageVariants: {
      cpp: {
        focus: 'int/long long/double/char/bool, std::cin/std::cout, static_cast<double>.',
        exerciseHint: 'Build a unit converter and temperature conversion using 9.0 / 5.0.',
        resourceIds: ['R03'],
      },
      java: {
        focus: 'int/long/double/char/boolean, Scanner/BufferedReader, explicit (double) cast.',
        exerciseHint: 'Build a unit converter and temperature conversion handling invalid token input.',
        resourceIds: [],
      },
    },
    requiresLanguageParity: true,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P0.03', 'P0-D02', 'P0-D03'],
  },
  {
    id: 'obj.lang.control-flow',
    title: 'Conditionals, Branching & Boolean Logic',
    domain: 'lang',
    outcomes: [
      'Write mutually exclusive if/else-if chains and switch dispatching with defensive defaults.',
      'Reason accurately about short-circuit &&/|| evaluation and boundary values.',
    ],
    prerequisiteIds: ['obj.lang.variables-types-io'],
    masteryRubric: conceptRubric([
      'Tests boundaries (-1, 0, 1) and invalid menu choices with clean default handling.',
    ]),
    languageVariants: {
      cpp: {
        focus: 'if/else-if, switch with break/default, enum class.',
        exerciseHint: 'Implement a geometry menu calculator and leap-year classifier.',
        resourceIds: ['R03'],
      },
      java: {
        focus: 'if/else-if, switch expressions/statements, enum.',
        exerciseHint: 'Implement a geometry menu calculator and leap-year classifier using enum dispatch.',
        resourceIds: [],
      },
    },
    requiresLanguageParity: true,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P0.03', 'P0-D04', 'P0-D05'],
  },
  {
    id: 'obj.lang.loops-invariants',
    title: 'Loops, Accumulators, Invariants & Basic Math Drills',
    domain: 'lang',
    outcomes: [
      'Write terminating while, for, and nested loops with explicit loop invariants.',
      'Solve digit extraction, primality (sqrt bound), and iterative Fibonacci problems.',
    ],
    prerequisiteIds: ['obj.lang.control-flow'],
    masteryRubric: conceptRubric([
      'Documents termination condition and tests 0, 1, sentinel-only, and invalid ranges.',
    ]),
    languageVariants: {
      cpp: {
        focus: 'while/for loops, break/continue, long long overflow safety.',
        exerciseHint: 'Implement sentinel sum, prime check using d <= n/d, digit reverse, and iterative Fibonacci.',
        resourceIds: ['R03', 'R08'],
      },
      java: {
        focus: 'while/for loops, break/continue, long overflow safety.',
        exerciseHint: 'Implement sentinel sum, prime check using d <= n/d, digit reverse, and iterative Fibonacci.',
        resourceIds: ['R08'],
      },
    },
    requiresLanguageParity: true,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P0.03', 'P0-D06', 'P0-D07', 'P0-D08', 'P0-D09', 'P0-D10', 'P0-D11', 'P0-D12'],
  },
  {
    id: 'obj.lang.functions-scope',
    title: 'Functions/Methods, Parameters, Scope & Call Stack',
    domain: 'lang',
    outcomes: [
      'Decompose programs into pure and mutating functions with clear parameter contracts.',
      'Trace call stacks, local scope, and multi-file module separation.',
    ],
    prerequisiteIds: ['obj.lang.loops-invariants'],
    masteryRubric: conceptRubric([
      'Traces nested calls accurately and separates reusable helpers cleanly across files.',
    ]),
    languageVariants: {
      cpp: {
        focus: 'Declarations vs definitions, header guards (.h/.cpp), pass-by-value vs reference.',
        exerciseHint: 'Split maxOfTwo into utils.h, utils.cpp, and main.cpp and trace nested calls.',
        resourceIds: ['R03'],
      },
      java: {
        focus: 'Static/instance methods, parameter passing (value of references), packages and classes.',
        exerciseHint: 'Move helper methods into a separate utility class and trace object vs primitive arguments.',
        resourceIds: [],
      },
    },
    requiresLanguageParity: true,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P0.04', 'P0-D13', 'P0-D14', 'P0-D15', 'P0-D25'],
  },
  {
    id: 'obj.lang.arrays-strings-matrices',
    title: 'Arrays, Strings, Frequency Counting & 2D Matrices',
    domain: 'lang',
    outcomes: [
      'Traverse arrays, strings, and 2D matrices safely within valid index bounds.',
      'Implement linear search, in-place reversal, palindrome check, frequency counting, and transpose.',
    ],
    prerequisiteIds: ['obj.lang.functions-scope'],
    masteryRubric: conceptRubric([
      'Handles empty, singleton, duplicate, and invalid-character inputs without out-of-bounds reads.',
    ]),
    languageVariants: {
      cpp: {
        focus: 'Fixed arrays, std::string, getline, 2D arrays.',
        exerciseHint: 'Implement min/max/mean, linear search, in-place reverse, palindrome, and 3x3 transpose.',
        resourceIds: ['R03', 'R05'],
      },
      java: {
        focus: 'int[], String/StringBuilder, charAt, int[][] row-major traversal.',
        exerciseHint: 'Implement min/max/mean, linear search, in-place reverse, palindrome, and 3x3 transpose.',
        resourceIds: [],
      },
    },
    requiresLanguageParity: true,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: [
      'P0.04',
      'P0-D16',
      'P0-D17',
      'P0-D18',
      'P0-D19',
      'P0-D20',
      'P0-D21',
      'P0-D22',
      'P0-D23',
      'P0-D24',
    ],
  },
  {
    id: 'obj.lang.readiness-check',
    title: 'Programming Foundations Readiness Gate',
    domain: 'lang',
    outcomes: [
      'Independently build, test, trace, and document a small CLI statistics utility from a blank editor.',
      'Diagnose logic bugs via dry runs and timed drills before starting DSA.',
    ],
    prerequisiteIds: ['obj.lang.arrays-strings-matrices', 'obj.swe.debugging-sanitizers'],
    masteryRubric: conceptRubric([
      'Builds array stats tool in <=35 min with input validation, edge tests, and clean README.',
      'Explains execution model and loop invariants without notes.',
    ]),
    languageVariants: {
      cpp: {
        focus: 'Blank-editor C++ CLI array stats tool with g++ build instructions.',
        exerciseHint: 'Complete the 35-minute array stats tool and reproduce README commands cleanly.',
        resourceIds: ['R03', 'R12'],
      },
      java: {
        focus: 'Blank-editor Java CLI array stats tool with javac/java run instructions.',
        exerciseHint: 'Complete the 35-minute array stats tool and reproduce README commands cleanly.',
        resourceIds: ['R12'],
      },
    },
    requiresLanguageParity: true,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P0.05', 'P0-D27', 'P0-D28', 'P0-D29', 'P0-D30', 'GATE-P0'],
  },
  {
    id: 'obj.lang.memory-references',
    title: 'References, Value vs Aliasing & Stack/Heap Intuition',
    domain: 'lang',
    outcomes: [
      'Distinguish copying values from aliasing/mutating caller-owned objects or containers.',
      'Reason about object/allocation lifetime on the stack vs heap.',
    ],
    prerequisiteIds: ['obj.lang.functions-scope'],
    masteryRubric: conceptRubric([
      'Chooses read-only borrow, copy, or mutating parameter deliberately and explains lifetime.',
    ]),
    languageVariants: {
      cpp: {
        focus: 'Pointers, lvalue/const references, stack vs heap, avoiding dangling references.',
        exerciseHint: 'Implement sum(const vector<int>&) and addToAll(vector<int>&, int) and contrast copies.',
        resourceIds: ['R03'],
      },
      java: {
        focus: 'Primitive values vs object references, GC-managed heap, mutability vs immutability.',
        exerciseHint: 'Contrast mutating a List<Integer> parameter vs reassigning a local reference.',
        resourceIds: [],
      },
    },
    requiresLanguageParity: true,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P1.01', 'P2-D02'],
  },
  {
    id: 'obj.lang.collections',
    title: 'Dynamic Arrays & Standard Collections',
    domain: 'lang',
    outcomes: [
      'Use dynamic lists, maps, sets, stacks, and queues with accurate complexity awareness.',
      'Avoid invalid reads on empty collections and accidental insertion during lookup.',
    ],
    prerequisiteIds: ['obj.lang.arrays-strings-matrices', 'obj.lang.memory-references'],
    masteryRubric: conceptRubric([
      'Chooses the right collection for ordered, unique, LIFO, FIFO, or key-value access.',
    ]),
    languageVariants: {
      cpp: {
        focus: 'std::vector, std::pair, std::map, std::unordered_map, std::set, std::stack, std::queue.',
        exerciseHint: 'Build a dynamic sequence accumulator and safe read-only frequency lookup.',
        resourceIds: ['R06'],
      },
      java: {
        focus: 'ArrayList, HashMap, TreeMap, HashSet, ArrayDeque (stack/queue).',
        exerciseHint: 'Build a dynamic sequence accumulator and safe getOrDefault frequency lookup.',
        resourceIds: [],
      },
    },
    requiresLanguageParity: true,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P1.02', 'P2-D01'],
  },
  {
    id: 'obj.lang.oop-essentials',
    title: 'OOP Essentials: Classes, Encapsulation & Composition',
    domain: 'lang',
    outcomes: [
      'Model domain entities with encapsulated state, constructors, and composition over deep inheritance.',
      'Design a cohesive multi-class CLI application with clear responsibilities.',
    ],
    prerequisiteIds: ['obj.lang.collections'],
    masteryRubric: conceptRubric([
      'Explains invariants protected by private fields and why composition avoids brittle hierarchies.',
    ]),
    languageVariants: {
      cpp: {
        focus: 'Classes, access specifiers, constructors/destructors, RAII basics.',
        exerciseHint: 'Structure a small CLI task tracker using Task and TaskStore classes.',
        resourceIds: ['R03'],
      },
      java: {
        focus: 'Classes, records, interfaces, encapsulation, constructors, equals/hashCode.',
        exerciseHint: 'Structure a small CLI task tracker using Task and TaskStore classes.',
        resourceIds: [],
      },
    },
    requiresLanguageParity: true,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P1.04'],
  },

  // ----------------------------------------------------------------------------
  // Software Engineering Basics (Git, Debugging, Testing, CI/Docker)
  // ----------------------------------------------------------------------------
  {
    id: 'obj.swe.debugging-sanitizers',
    title: 'Debugging, Stepping & Runtime Error Detection',
    domain: 'swe',
    outcomes: [
      'Use a debugger breakpoint to inspect loop indices and call stack state.',
      'Reproduce and diagnose an out-of-bounds or invalid-input failure systematically.',
    ],
    prerequisiteIds: ['obj.lang.functions-scope'],
    masteryRubric: conceptRubric([
      'Captures one reproduced bug diagnostic, explains root cause, and proves the fix.',
    ]),
    languageVariants: {
      cpp: {
        focus: 'gdb/lldb breakpoints and -fsanitize=address,undefined -g.',
        exerciseHint: 'Trigger an out-of-bounds vector/array read under ASan/UBSan and fix it.',
        resourceIds: ['R11'],
      },
      java: {
        focus: 'IDE/jdb breakpoints, reading stack traces, bounds/null exceptions.',
        exerciseHint: 'Step through a loop bug in a debugger and diagnose an IndexOutOfBoundsException.',
        resourceIds: ['R11'],
      },
    },
    requiresLanguageParity: true,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P0.02', 'P0-D26'],
  },
  {
    id: 'obj.swe.git-github',
    title: 'Git Version Control & GitHub PR Workflow',
    domain: 'swe',
    outcomes: [
      'Create feature branches, focused commits, pull requests, and clean merges.',
      'Publish a reproducible repository README with build/test commands.',
    ],
    prerequisiteIds: ['obj.lang.program-execution'],
    masteryRubric: conceptRubric([
      'Demonstrates a branch -> commit -> PR -> merge cycle and clean checkout run.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P1.05', 'R12', 'R14'],
  },
  {
    id: 'obj.swe.testing-ci-docker',
    title: 'Automated Testing, Containers & Continuous Integration',
    domain: 'swe',
    outcomes: [
      'Write meaningful happy-path, validation, and authorization failure tests with isolated fixtures.',
      'Containerize a service with PostgreSQL and run automated tests on push/PR.',
    ],
    prerequisiteIds: ['obj.swe.git-github', 'obj.be.api-crud'],
    masteryRubric: conceptRubric([
      'Fresh environment reproduces tests via CI workflow and documents setup steps.',
    ]),
    backendVariants: {
      fastapi: {
        focus: 'pytest, FastAPI TestClient/HTTPX, Docker Compose, GitHub Actions.',
        exerciseHint: 'Write 20+ pytest cases including 401/403/422 paths and run them in GitHub Actions.',
        resourceIds: ['R24', 'R25', 'R29', 'R30'],
      },
      spring: {
        focus: 'JUnit 5, Spring Boot MockMvc/Testcontainers, Docker Compose, GitHub Actions.',
        exerciseHint: 'Write 20+ JUnit/MockMvc cases including 401/403/400 paths and run them in GitHub Actions.',
        resourceIds: ['R29', 'R30'],
      },
    },
    requiresLanguageParity: false,
    requiresBackendParity: true,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: INTERNSHIP_AND_PLACEMENT,
    version: '1.0.0',
    legacyCodes: ['PROJ-A', 'P3'],
  },

  // ----------------------------------------------------------------------------
  // DSA Core (shared across C++/Java and all paths)
  // ----------------------------------------------------------------------------
  {
    id: 'obj.dsa.complexity',
    title: 'Big-O Time & Space Complexity Analysis',
    domain: 'dsa',
    outcomes: [
      'Count dominant operations for constant, linear, logarithmic, linearithmic, and quadratic loops.',
      'Separate auxiliary space from input/output storage and avoid unfounded timing claims.',
    ],
    prerequisiteIds: ['obj.lang.loops-invariants'],
    masteryRubric: dsaRubric([
      'Derives operation counts and auxiliary space accurately before coding.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P1.03', 'P2-D03'],
  },
  {
    id: 'obj.dsa.arrays-prefix-hashing',
    title: 'Prefix Sums, Sorting & Frequency Hashing',
    domain: 'dsa',
    outcomes: [
      'Build 1D prefix sums for O(1) static half-open range queries.',
      'Use sorting and hash maps/sets deliberately while respecting order loss and lookup mutation.',
    ],
    prerequisiteIds: ['obj.dsa.complexity', 'obj.lang.collections'],
    masteryRubric: dsaRubric([
      'Handles empty inputs, negative values, duplicates, and invalid range bounds.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P2.01', 'P2-D04', 'P2-D08', 'P2-D09', 'P2-D10', 'P2-D20'],
  },
  {
    id: 'obj.dsa.two-pointers-window',
    title: 'Two Pointers & Sliding Window Patterns',
    domain: 'dsa',
    outcomes: [
      'Apply opposite-end pointers on sorted inputs and prove why discarded states cannot succeed.',
      'Implement fixed-length and monotonic variable-length sliding windows with stated preconditions.',
    ],
    prerequisiteIds: ['obj.dsa.arrays-prefix-hashing'],
    masteryRubric: dsaRubric([
      'Explains nonnegativity/sortedness preconditions and tests negative/empty edge cases.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P2.01', 'P2.02', 'P2-D05', 'P2-D11', 'P2-D12'],
  },
  {
    id: 'obj.dsa.binary-search',
    title: 'Binary Search, Bounds & Monotonic Answer Space',
    domain: 'dsa',
    outcomes: [
      'Write half-open binary search for membership and lower/upper bound without off-by-one bugs.',
      'Apply binary search to monotonic feasibility predicates.',
    ],
    prerequisiteIds: ['obj.dsa.complexity', 'obj.dsa.arrays-prefix-hashing'],
    masteryRubric: dsaRubric([
      'Proves interval shrinks every iteration and tests empty, singleton, and duplicate bounds.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P1.03', 'P2.02', 'P2-D06', 'P2-D07'],
  },
  {
    id: 'obj.dsa.linear-structures',
    title: 'Stacks, Queues & Linked Lists',
    domain: 'dsa',
    outcomes: [
      'Use LIFO stacks and FIFO queues with explicit empty guards and monotonic pattern intuition.',
      'Traverse, unlink, and reverse singly linked lists and detect cycles safely.',
    ],
    prerequisiteIds: ['obj.lang.collections', 'obj.dsa.complexity'],
    masteryRubric: dsaRubric([
      'Handles empty, single-node, malformed sequence, and cycle edge cases safely.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P2.03', 'P2-D13', 'P2-D14', 'P2-D15'],
  },
  {
    id: 'obj.dsa.recursion-backtracking',
    title: 'Recursion & Backtracking',
    domain: 'dsa',
    outcomes: [
      'Design base cases and recursive decomposition with shared-state restoration (push/pop).',
      'Generate subsets, combinations, and bounded constraint searches.',
    ],
    prerequisiteIds: ['obj.lang.functions-scope', 'obj.dsa.complexity'],
    masteryRubric: dsaRubric([
      'Traces call stack, restores shared path cleanly, and bounds exponential search costs.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P2.07', 'P2-D16'],
  },
  {
    id: 'obj.dsa.trees-heaps',
    title: 'Binary Trees, BSTs & Heaps/Priority Queues',
    domain: 'dsa',
    outcomes: [
      'Implement preorder, inorder, postorder, and level-order traversals and BST invariants.',
      'Use heaps for top-K and streaming minimum/maximum problems.',
    ],
    prerequisiteIds: ['obj.dsa.linear-structures', 'obj.dsa.recursion-backtracking'],
    masteryRubric: dsaRubric([
      'States O(N) time / O(H) stack complexity and distinguishes binary tree vs BST ordering.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P2.07', 'P2-D17', 'P3'],
  },
  {
    id: 'obj.dsa.graphs-traversal',
    title: 'Graphs: BFS, DFS, Connected Components & Shortest Paths',
    domain: 'dsa',
    outcomes: [
      'Model graphs with adjacency lists, traverse all components with BFS/DFS, and detect cycles.',
      'Apply unweighted BFS shortest paths and foundational topological sort / Dijkstra.',
    ],
    prerequisiteIds: ['obj.dsa.trees-heaps'],
    masteryRubric: dsaRubric([
      'Marks nodes on discovery, sweeps isolated vertices, and derives O(V+E) cost.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P2.07', 'P2-D18', 'P4'],
  },
  {
    id: 'obj.dsa.greedy-intervals',
    title: 'Greedy Heuristics & Interval Scheduling',
    domain: 'dsa',
    outcomes: [
      'Sort intervals and merge/schedule overlapping windows with explicit exchange arguments.',
    ],
    prerequisiteIds: ['obj.dsa.arrays-prefix-hashing', 'obj.dsa.trees-heaps'],
    masteryRubric: dsaRubric([
      'Justifies greedy choice and produces a counterexample when a naive heuristic fails.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: INTERNSHIP_AND_PLACEMENT,
    version: '1.0.0',
    legacyCodes: [],
  },
  {
    id: 'obj.dsa.dp-foundations',
    title: 'Dynamic Programming Foundations & Core Patterns',
    domain: 'dsa',
    outcomes: [
      'Define state, base cases, recurrence transition, and iteration order before writing code.',
      'Solve 1D/2D DP patterns including memoization and bottom-up tabulation.',
    ],
    prerequisiteIds: ['obj.dsa.recursion-backtracking', 'obj.dsa.complexity'],
    masteryRubric: dsaRubric([
      'Explains state meaning, handles zero/negative invalid inputs, and optimizes space where clear.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: ALL_PATHS,
    version: '1.0.0',
    legacyCodes: ['P2.07', 'P2-D19', 'P4'],
  },
  {
    id: 'obj.dsa.advanced-placement',
    title: 'Advanced Trees, Graphs & DP (Placement Depth)',
    domain: 'dsa',
    outcomes: [
      'Solve harder multi-pattern graph, DP on trees/bitmasks/strings, trie, and DSU problems.',
    ],
    prerequisiteIds: ['obj.dsa.graphs-traversal', 'obj.dsa.dp-foundations', 'obj.dsa.greedy-intervals'],
    masteryRubric: dsaRubric([
      'Solves unseen Medium/Hard interview problems independently with clean trade-off explanation.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: PLACEMENT_ONLY,
    version: '1.0.0',
    legacyCodes: ['P6'],
  },

  // ----------------------------------------------------------------------------
  // SQL & Database Engineering
  // ----------------------------------------------------------------------------
  {
    id: 'obj.db.sql-core',
    title: 'Relational Modeling, SQL Queries & Multi-Table Joins',
    domain: 'db',
    outcomes: [
      'Design normalized tables with primary keys, foreign keys, UNIQUE, and NOT NULL constraints.',
      'Write INNER/LEFT JOINs, GROUP BY/HAVING aggregations, and handle NULL semantics accurately.',
    ],
    prerequisiteIds: [],
    masteryRubric: conceptRubric([
      'Writes multi-table joins and explains COUNT(col) vs COUNT(*) without ORM assistance.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: INTERNSHIP_AND_PLACEMENT,
    version: '1.0.0',
    legacyCodes: ['P2.04'],
  },
  {
    id: 'obj.db.transactions-indexes',
    title: 'Transactions, ACID Isolation & Index Query Plans',
    domain: 'db',
    outcomes: [
      'Execute multi-statement atomic transactions with rollback on simulated failure.',
      'Read EXPLAIN plans and reason about B-tree index selectivity vs write overhead.',
    ],
    prerequisiteIds: ['obj.db.sql-core'],
    masteryRubric: conceptRubric([
      'Explains ACID, isolation levels, and measured query-plan tradeoffs on larger datasets.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: INTERNSHIP_AND_PLACEMENT,
    version: '1.0.0',
    legacyCodes: ['DB', 'P3', 'P4'],
  },

  // ----------------------------------------------------------------------------
  // Core Computer Science (OS & Networking)
  // ----------------------------------------------------------------------------
  {
    id: 'obj.cs.os-processes-memory',
    title: 'OS Processes, Address Spaces & Virtual Memory',
    domain: 'cs',
    outcomes: [
      'Contrast programs vs processes, CPU scheduling basics, stack/heap layout, and virtual memory.',
    ],
    prerequisiteIds: ['obj.lang.program-execution'],
    masteryRubric: conceptRubric([
      'Diagrams two isolated processes and explains context switching overhead.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: INTERNSHIP_AND_PLACEMENT,
    version: '1.0.0',
    legacyCodes: ['CS', 'P3'],
  },
  {
    id: 'obj.cs.os-concurrency',
    title: 'Threads, Race Conditions, Locks & Deadlocks',
    domain: 'cs',
    outcomes: [
      'Trace lost-update interleavings and protect critical sections with locks.',
      'State deadlock conditions and prevention strategies.',
    ],
    prerequisiteIds: ['obj.cs.os-processes-memory'],
    masteryRubric: conceptRubric([
      'Explains a race condition interleaving and mutex/deadlock avoidance cleanly.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: INTERNSHIP_AND_PLACEMENT,
    version: '1.0.0',
    legacyCodes: ['CS', 'P4'],
  },
  {
    id: 'obj.cs.networking-http',
    title: 'HTTP, REST Semantics, DNS, TCP & TLS',
    domain: 'cs',
    outcomes: [
      'Trace a browser URL request across DNS, TCP handshake, TLS, HTTP methods, and status codes.',
      'Distinguish transport failures from 4xx/5xx application responses.',
    ],
    prerequisiteIds: [],
    masteryRubric: conceptRubric([
      'Narrates DNS -> TCP -> TLS -> HTTP end-to-end and inspects a live request safely.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: INTERNSHIP_AND_PLACEMENT,
    version: '1.0.0',
    legacyCodes: ['CS', 'P2.06', 'R19', 'R27', 'R28'],
  },

  // ----------------------------------------------------------------------------
  // Backend Engineering (FastAPI / Spring Boot parity; Python ONLY for FastAPI)
  // ----------------------------------------------------------------------------
  {
    id: 'obj.be.python-literacy',
    title: 'Python Literacy for FastAPI Backend Track',
    domain: 'be',
    outcomes: [
      'Set up virtual environments, use lists/dicts/functions/exceptions/type hints, and read FastAPI code.',
    ],
    prerequisiteIds: ['obj.lang.functions-scope'],
    masteryRubric: conceptRubric([
      'Creates a clean venv, manipulates structured JSON-like dicts, and handles exceptions safely.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: true,
    sharedAcrossPaths: INTERNSHIP_AND_PLACEMENT,
    version: '1.0.0',
    legacyCodes: ['P2.05', 'R18'],
  },
  {
    id: 'obj.be.api-crud',
    title: 'REST API Design, Validation & Persistent CRUD Service',
    domain: 'be',
    outcomes: [
      'Build GET/POST/PATCH/DELETE endpoints with schema validation, clean error codes, and PostgreSQL persistence.',
    ],
    prerequisiteIds: ['obj.cs.networking-http', 'obj.db.sql-core'],
    masteryRubric: conceptRubric([
      'Persists records across restart, validates malformed payloads, and handles missing IDs deliberately.',
    ]),
    backendVariants: {
      fastapi: {
        focus: 'FastAPI routers, Pydantic models, SQLAlchemy 2.0 + PostgreSQL (requires obj.be.python-literacy).',
        exerciseHint: 'Build Task API CRUD endpoints backed by PostgreSQL with Alembic migrations.',
        resourceIds: ['R20', 'R21', 'R22', 'R23'],
      },
      spring: {
        focus: 'Spring Boot controllers, Bean Validation DTOs, Spring Data JPA/JDBC + PostgreSQL (Java users stay in Java).',
        exerciseHint: 'Build Task API CRUD endpoints backed by PostgreSQL with Flyway migrations.',
        resourceIds: ['R16'],
      },
    },
    requiresLanguageParity: false,
    requiresBackendParity: true,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: INTERNSHIP_AND_PLACEMENT,
    version: '1.0.0',
    legacyCodes: ['P2.06', 'PROJ-A'],
  },
  {
    id: 'obj.be.auth-security',
    title: 'Authentication, Owner Authorization & OWASP API Hygiene',
    domain: 'be',
    outcomes: [
      'Implement hashed credentials, authenticated sessions/tokens, and strict owner-level access checks.',
      'Audit endpoints against BOLA/IDOR, injection, and misconfiguration.',
    ],
    prerequisiteIds: ['obj.be.api-crud'],
    masteryRubric: conceptRubric([
      'Verifies 401 on missing credentials and 403 on cross-account access with automated tests.',
    ]),
    backendVariants: {
      fastapi: {
        focus: 'FastAPI dependency guards, password hashing, owner-scoped SQLAlchemy queries.',
        exerciseHint: 'Add two-user isolation tests blocking cross-account task edits.',
        resourceIds: ['R20', 'R31'],
      },
      spring: {
        focus: 'Spring Security filter chain, PasswordEncoder, owner-scoped repository checks.',
        exerciseHint: 'Add two-user isolation tests blocking cross-account task edits.',
        resourceIds: ['R31'],
      },
    },
    requiresLanguageParity: false,
    requiresBackendParity: true,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: INTERNSHIP_AND_PLACEMENT,
    version: '1.0.0',
    legacyCodes: ['PROJ-A', 'R31'],
  },
  {
    id: 'obj.be.deployment-observability',
    title: 'Deployment, Structured Logging & Error Handling',
    domain: 'be',
    outcomes: [
      'Deploy a backend API with health checks, structured logs (no secrets), and predictable error responses.',
      'Connect a simple web frontend or HTTP client against the deployed service.',
    ],
    prerequisiteIds: ['obj.be.auth-security', 'obj.swe.testing-ci-docker', 'obj.db.transactions-indexes'],
    masteryRubric: conceptRubric([
      'Reproduces clean deploy health check, inspects redacted logs, and handles upstream failure gracefully.',
    ]),
    backendVariants: {
      fastapi: {
        focus: 'Uvicorn/Gunicorn config, JSON logging, FastAPI exception handlers, env validation.',
        exerciseHint: 'Deploy Project 1 with /healthz, structured request logs, and README demo instructions.',
        resourceIds: ['R20', 'R29'],
      },
      spring: {
        focus: 'Spring Boot Actuator health endpoint, SLF4J structured logging, ControllerAdvice error mapping.',
        exerciseHint: 'Deploy Project 1 with /actuator/health, structured request logs, and README demo instructions.',
        resourceIds: ['R29'],
      },
    },
    requiresLanguageParity: false,
    requiresBackendParity: true,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: INTERNSHIP_AND_PLACEMENT,
    version: '1.0.0',
    legacyCodes: ['PROJ-B', 'P4', 'P5'],
  },

  // ----------------------------------------------------------------------------
  // LLD & System Design
  // ----------------------------------------------------------------------------
  {
    id: 'obj.design.lld-intro',
    title: 'Introductory LLD, SOLID & Design Patterns',
    domain: 'design',
    outcomes: [
      'Apply cohesion, interfaces, and pragmatic design patterns to modularize small systems.',
    ],
    prerequisiteIds: ['obj.lang.oop-essentials', 'obj.be.api-crud'],
    masteryRubric: conceptRubric([
      'Sketches responsibilities and trade-offs for a small object-oriented design without over-engineering.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: INTERNSHIP_AND_PLACEMENT,
    version: '1.0.0',
    legacyCodes: [],
  },
  {
    id: 'obj.design.system-design-basics',
    title: 'Scalability, Caching, Queues & Distributed Systems Intro',
    domain: 'design',
    outcomes: [
      'Diagram load balancers, caching, read replicas, queues, and basic trade-offs (latency vs consistency).',
    ],
    prerequisiteIds: ['obj.be.deployment-observability', 'obj.cs.networking-http', 'obj.design.lld-intro'],
    masteryRubric: conceptRubric([
      'Sketches a URL shortener or rate limiter with failure modes and bottleneck analysis.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: PLACEMENT_ONLY,
    version: '1.0.0',
    legacyCodes: ['P6', 'R32'],
  },

  // ----------------------------------------------------------------------------
  // Career, Aptitude, Resume, Mock Interviews & Applications
  // ----------------------------------------------------------------------------
  {
    id: 'obj.career.aptitude-oa',
    title: 'Aptitude, Timed Online Assessments & Problem Selection',
    domain: 'career',
    outcomes: [
      'Solve mixed timed sets without topic labels and log mistakes honestly.',
    ],
    prerequisiteIds: ['obj.dsa.arrays-prefix-hashing', 'obj.dsa.binary-search'],
    masteryRubric: conceptRubric([
      'Completes timed mixed sets with error categorization (concept, edge case, speed, misread).',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: INTERNSHIP_AND_PLACEMENT,
    version: '1.0.0',
    legacyCodes: ['P5'],
  },
  {
    id: 'obj.career.resume-portfolio',
    title: 'Truthful One-Page Resume, Portfolio README & Behavioral Stories',
    domain: 'career',
    outcomes: [
      'Write a verified one-page resume linking real deployed/tested projects and prepare concise behavioral stories.',
    ],
    prerequisiteIds: ['obj.swe.git-github'],
    masteryRubric: conceptRubric([
      'Zero fabricated metrics; every project bullet maps to demonstrable repo evidence.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: INTERNSHIP_AND_PLACEMENT,
    version: '1.0.0',
    legacyCodes: ['R33', 'R34', 'P5'],
  },
  {
    id: 'obj.career.mock-interviews',
    title: 'Structured Mock Interviews & Application Execution',
    domain: 'career',
    outcomes: [
      'Run 45-minute Clarify -> Design -> Code -> Test coding mocks and track eligible applications cleanly.',
    ],
    prerequisiteIds: ['obj.career.aptitude-oa', 'obj.career.resume-portfolio', 'obj.dsa.graphs-traversal'],
    masteryRubric: conceptRubric([
      'Communicates trade-offs clearly, writes testable code, and logs honest application outcomes.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: INTERNSHIP_AND_PLACEMENT,
    version: '1.0.0',
    legacyCodes: ['P5', 'P6', 'GATE-P5', 'R37'],
  },

  // ----------------------------------------------------------------------------
  // Optional AI Engineering (Elective / Placement)
  // ----------------------------------------------------------------------------
  {
    id: 'obj.ai.grounded-retrieval',
    title: 'Applied AI, Retrieval Grounding & Code Verification (Elective)',
    domain: 'ai',
    outcomes: [
      'Compare lexical vs embedding retrieval, cite exact source spans, abstain when unsupported, and audit AI-written code.',
    ],
    prerequisiteIds: ['obj.be.deployment-observability'],
    masteryRubric: conceptRubric([
      'Evaluates retrieval on a repeatable question set including unanswerable and prompt-injection cases.',
    ]),
    requiresLanguageParity: false,
    requiresBackendParity: false,
    requiresPythonLiteracy: false,
    sharedAcrossPaths: PLACEMENT_ONLY,
    version: '1.0.0',
    legacyCodes: ['P7', 'PROJ-C', 'GATE-P7'],
  },
]);
