const learn = (title: string, slug: string) => ({
  title, url: 'https://www.learncpp.com/cpp-tutorial/' + slug + '/', provider: 'LearnCpp',
});
const reference = (name: string) => ({
  title: 'std::' + name, url: 'https://en.cppreference.com/cpp/container/' + name, provider: 'cppreference',
});

export const topics = {
  compiler: learn('Compiler, linker and libraries', 'introduction-to-the-compiler-linker-and-libraries'),
  first: learn('Compile your first program', 'compiling-your-first-program'),
  warnings: learn('Compiler warnings and errors', 'configuring-your-compiler-warning-and-error-levels'),
  variables: learn('Variable assignment and initialization', 'variable-assignment-and-initialization'),
  io: learn('Input and output with cin and cout', 'introduction-to-iostream-cout-cin-and-endl'),
  operators: learn('Arithmetic operators', 'arithmetic-operators'),
  cast: learn('Type conversion and static_cast', 'explicit-type-conversion-casting-and-static-cast'),
  branches: learn('If statements and blocks', 'if-statements-and-blocks'),
  choice: learn('Switch statements', 'switch-statement-basics'),
  whileLoop: learn('While loops', 'introduction-to-loops-and-while-statements'),
  forLoop: learn('For loops', 'for-statements'),
  control: learn('Break and continue', 'break-and-continue'),
  input: learn('Handling invalid input', 'stdcin-and-handling-invalid-input'),
  functions: learn('Functions', 'introduction-to-functions'),
  scope: learn('Local scope', 'introduction-to-local-scope'),
  headers: learn('Header files', 'header-files'),
  guards: learn('Header guards', 'header-guards'),
  arrays: learn('std::array', 'introduction-to-stdarray'),
  vectors: learn('std::vector and list constructors', 'introduction-to-stdvector-and-list-constructors'),
  traversal: learn('Arrays and loops', 'arrays-and-loops'),
  strings: learn('std::string', 'introduction-to-stdstring'),
  matrix: learn('Multidimensional arrays', 'multidimensional-stdarray'),
  classes: learn('Classes', 'introduction-to-classes'),
  access: learn('Public and private members', 'public-and-private-members-and-access-specifiers'),
  constructors: learn('Constructors', 'introduction-to-constructors'),
  virtual: learn('Virtual functions', 'virtual-functions'),
  exceptions: learn('Exception handling', 'basic-exception-handling'),
  templates: learn('Function templates', 'function-templates'),
  map: reference('map'),
  set: reference('set'),
  deque: reference('deque'),
  heap: reference('priority_queue'),
};

export type Topic = keyof typeof topics;
export const lessonTopics: Record<number, Topic[]> = {
  1: ['compiler', 'first', 'warnings'], 2: ['variables', 'io'], 3: ['operators', 'cast'],
  4: ['branches'], 5: ['choice'], 6: ['whileLoop', 'input'], 7: ['forLoop'],
  8: ['forLoop'], 9: ['control'], 10: ['forLoop'], 11: ['whileLoop', 'operators'],
  12: ['forLoop'], 13: ['functions'], 14: ['functions'], 15: ['scope'],
  16: ['arrays', 'vectors'], 17: ['traversal'], 18: ['traversal'], 19: ['traversal'],
  20: ['arrays', 'strings'], 21: ['strings'], 22: ['strings'], 23: ['matrix'],
  24: ['matrix'], 25: ['headers', 'guards'], 29: ['traversal', 'input'],
};

export const foundationDays: Record<string, number[]> = {
  'm-setup': [1],
  'm-basics': [2,3,4,5,6,7,8,9,10,11,12,13,14,15,25],
  'm-arrays': [16,17,18,19,20,21,22,23,24],
};

export const moduleTopics: Record<string, Topic[]> = {
  ...Object.fromEntries(Object.entries(foundationDays).map(([id, days]) =>
    [id, Array.from(new Set(days.flatMap(day => lessonTopics[day]))) ])),
  'm-oop': ['classes', 'access', 'constructors', 'virtual'],
  'm-collections': ['vectors', 'map', 'set', 'deque', 'heap', 'templates', 'exceptions'],
  'pattern-matrix': ['matrix'],
  'pattern-queues': ['deque'],
  'pattern-heaps-and-priority-queues': ['heap'],
};
