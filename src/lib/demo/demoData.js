// ---------------------------------------------------------------------------
// LOCAL DEMO DATA  (only used when VITE_DEMO_MODE=true)
// Lets the UI be explored without touching the real Supabase project.
// ---------------------------------------------------------------------------

export const DEMO_CREDENTIALS = {
  email: "demo@inviants.dev",
  password: "Demo@12345",
};

export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";

const starter = (note) => ({
  javascript: `// ${note}\nconst input = require("fs").readFileSync(0, "utf8").trim().split("\\n");\n\n// Write your solution here\nconsole.log();\n`,
  python: `# ${note}\nimport sys\ndata = sys.stdin.read().strip().split("\\n")\n\n# Write your solution here\nprint()\n`,
  java: `// ${note}\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your solution here\n    }\n}\n`,
  cpp: `// ${note}\n#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n`,
});

const p = (
  title,
  slug,
  difficulty,
  topic,
  tags,
  description,
  sampleInput,
  sampleOutput,
  sampleExplanation,
  constraints = "1 <= n <= 10^5"
) => ({
  title,
  slug,
  difficulty,
  topic,
  tags,
  description,
  inputFormat: "The first line contains the size of the input. The following line(s) contain the data.",
  outputFormat: "Print a single line containing the answer.",
  constraints,
  sampleInput,
  sampleOutput,
  sampleExplanation,
  starterCode: starter(title),
});

// Hidden tests for a few demo problems. These are only read by the demo
// "server" (demoSupabase) and are never part of the problem objects the UI gets.
export const DEMO_TESTS = {
  "two-sum": [
    { input: "3\n3 2 4\n6", output: "1 2" },
    { input: "2\n3 3\n6", output: "0 1" },
  ],
  "reverse-a-string": [
    { input: "abc", output: "cba" },
    { input: "a", output: "a" },
  ],
  "valid-parentheses": [
    { input: "(]", output: "false" },
    { input: "{[]}", output: "true" },
  ],
  "binary-search": [
    { input: "5\n1 3 5 7 9\n4", output: "-1" },
    { input: "1\n5\n5", output: "0" },
  ],
  "maximum-subarray": [
    { input: "1\n-3", output: "-3" },
    { input: "5\n5 4 -1 7 8", output: "23" },
  ],
};

export const DEMO_PROBLEMS = [
  p("Two Sum", "two-sum", "Easy", "Arrays, Hash Table", "array, hashing",
    "Given an array of integers and a target value, print the indices (0-based) of the two numbers that add up to the target. Exactly one valid pair exists.",
    "4\n2 7 11 15\n9", "0 1", "nums[0] + nums[1] = 2 + 7 = 9."),
  p("Reverse a String", "reverse-a-string", "Easy", "Strings", "string, two-pointers",
    "Given a string, print the string reversed.",
    "hello", "olleh", "Reading the characters from the end gives `olleh`.", "1 <= |s| <= 10^5"),
  p("Valid Parentheses", "valid-parentheses", "Easy", "Stack, Strings", "stack, string",
    "Given a string containing only the characters `()[]{}`, determine whether the input string is valid. Brackets must close in the correct order.",
    "()[]{}", "true", "Every opening bracket is closed by the same type in the right order.", "1 <= |s| <= 10^4"),
  p("Maximum Subarray", "maximum-subarray", "Medium", "Arrays, Dynamic Programming", "array, dp, kadane",
    "Find the contiguous subarray with the largest sum and print that sum.",
    "9\n-2 1 -3 4 -1 2 1 -5 4", "6", "The subarray [4, -1, 2, 1] has the largest sum = 6."),
  p("Binary Search", "binary-search", "Easy", "Binary Search, Arrays", "binary-search, array",
    "Given a sorted array and a target, print the index of the target or -1 if it does not exist. Use O(log n) time.",
    "6\n-1 0 3 5 9 12\n9", "4", "9 exists at index 4."),
  p("Merge Intervals", "merge-intervals", "Medium", "Arrays, Sorting", "array, sorting, intervals",
    "Given a list of intervals, merge all overlapping intervals and print the result.",
    "4\n1 3\n2 6\n8 10\n15 18", "1 6\n8 10\n15 18", "Intervals [1,3] and [2,6] overlap, so they merge into [1,6]."),
  p("Reverse Linked List", "reverse-linked-list", "Easy", "Linked List", "linked-list, pointers",
    "Given the head of a singly linked list, reverse it and print the new list.",
    "5\n1 2 3 4 5", "5 4 3 2 1", "Every next pointer is reversed."),
  p("Number of Islands", "number-of-islands", "Medium", "Graphs, Matrix", "bfs, dfs, grid",
    "Given a 2D grid of '1' (land) and '0' (water), count the number of islands. An island is surrounded by water and formed by connecting adjacent lands horizontally or vertically.",
    "3 3\n110\n010\n001", "2", "There are two separate groups of land."),
  p("Longest Increasing Subsequence", "longest-increasing-subsequence", "Medium", "Dynamic Programming", "dp, binary-search",
    "Given an integer array, print the length of the longest strictly increasing subsequence.",
    "8\n10 9 2 5 3 7 101 18", "4", "One LIS is [2, 3, 7, 101]."),
  p("Lowest Common Ancestor", "lowest-common-ancestor", "Medium", "Trees", "tree, dfs, recursion",
    "Given a binary tree and two nodes, find their lowest common ancestor.",
    "7\n3 5 1 6 2 0 8\n5 1", "3", "The LCA of nodes 5 and 1 is 3."),
  p("Trapping Rain Water", "trapping-rain-water", "Hard", "Arrays, Two Pointers", "array, two-pointers, stack",
    "Given n non-negative integers representing an elevation map, compute how much water it can trap after raining.",
    "12\n0 1 0 2 1 0 1 3 2 1 2 1", "6", "Six units of water are trapped between the bars."),
  p("Median of Two Sorted Arrays", "median-of-two-sorted-arrays", "Hard", "Binary Search, Arrays", "binary-search, divide-and-conquer",
    "Given two sorted arrays, return the median of the two sorted arrays in O(log(m+n)) time.",
    "2\n1 3\n1\n2", "2.0", "Merged array = [1,2,3] and the median is 2."),
  p("Word Ladder", "word-ladder", "Hard", "Graphs, Strings", "bfs, graph, string",
    "Return the length of the shortest transformation sequence from beginWord to endWord, changing one letter at a time using words from a dictionary.",
    "hit cog\nhot dot dog lot log cog", "5", "hit -> hot -> dot -> dog -> cog."),
];

// ---- Demo profiles / leaderboard ------------------------------------------

const otherUsers = [
  ["u1", "Aarav Sharma", "aarav_s", ["two-sum", "reverse-a-string", "valid-parentheses", "maximum-subarray", "binary-search", "merge-intervals", "number-of-islands", "trapping-rain-water"]],
  ["u2", "Priya Verma", "priya_v", ["two-sum", "reverse-a-string", "valid-parentheses", "maximum-subarray", "binary-search", "longest-increasing-subsequence"]],
  ["u3", "Rohan Gupta", "rohan_g", ["two-sum", "reverse-a-string", "binary-search", "reverse-linked-list", "merge-intervals"]],
  ["u4", "Sneha Iyer", "sneha_i", ["two-sum", "valid-parentheses", "reverse-linked-list"]],
  ["u5", "Kabir Singh", "kabir_s", ["two-sum", "reverse-a-string"]],
  ["u6", "Meera Nair", "meera_n", ["two-sum"]],
];

const uuidFor = (key) => `00000000-0000-4000-8000-0000000000${key.replace("u", "1")}`;

const daysAgo = (d, h = 0) =>
  new Date(Date.now() - d * 86400000 - h * 3600000).toISOString();

export function buildSeedDb() {
  const profiles = [
    {
      id: DEMO_USER_ID,
      full_name: "Demo Student",
      username: "demo_user",
      created_at: daysAgo(30),
    },
    ...otherUsers.map(([key, name, username]) => ({
      id: uuidFor(key),
      full_name: name,
      username,
      created_at: daysAgo(60),
    })),
  ];

  let n = 1;
  const submissions = [];

  otherUsers.forEach(([key, , , solved], idx) => {
    solved.forEach((slug, i) => {
      submissions.push({
        id: `seed-${n++}`,
        user_id: uuidFor(key),
        problem_id: slug,
        language: ["python", "javascript", "java", "cpp"][(idx + i) % 4],
        status: "Accepted",
        code: "// seeded demo submission",
        submitted_at: daysAgo(i + idx, i),
      });
    });
  });

  const mine = [
    ["two-sum", "Accepted", "python", 6, 2],
    ["reverse-a-string", "Accepted", "javascript", 5, 1],
    ["valid-parentheses", "Wrong Answer", "java", 4, 3],
    ["valid-parentheses", "Accepted", "java", 4, 1],
    ["maximum-subarray", "Time Limit Exceeded", "cpp", 2, 5],
    ["binary-search", "Accepted", "python", 1, 2],
    ["number-of-islands", "Runtime Error (NZEC)", "python", 0, 4],
  ];

  mine.forEach(([slug, status, language, d, h]) => {
    submissions.push({
      id: `mine-${n++}`,
      user_id: DEMO_USER_ID,
      problem_id: slug,
      language,
      status,
      code: `// ${status} attempt for ${slug}\n// (demo data)`,
      submitted_at: daysAgo(d, h),
    });
  });

  return {
    profiles,
    submissions,
    bookmarks: [
      { id: "bm-1", user_id: DEMO_USER_ID, problem_id: "merge-intervals", created_at: daysAgo(2) },
      { id: "bm-2", user_id: DEMO_USER_ID, problem_id: "trapping-rain-water", created_at: daysAgo(1) },
    ],
    user_solved_problems: [],
  };
}

export const DEMO_LANGUAGE_TOPICS = [
  { id: 1, topic_id: "01", topic_name: "Introduction to Java", level: "Beginner", description: "JDK, JRE, JVM and your first program", video_url: "https://example.com", class_notes_pdf: "https://example.com", quiz_url: "https://example.com" },
  { id: 2, topic_id: "02", topic_name: "Variables & Data Types", level: "Beginner", description: "Primitives, casting and operators", video_url: "https://example.com", class_notes_pdf: "https://example.com", book_pdf: "https://example.com", quiz_url: "https://example.com" },
  { id: 3, topic_id: "03", topic_name: "Control Flow", level: "Beginner", description: "if/else, switch and loops", video_url: "https://example.com", class_notes_pdf: "https://example.com", quiz_url: "https://example.com" },
  { id: 4, topic_id: "04", topic_name: "Object-Oriented Programming", level: "Intermediate", description: "Classes, inheritance and polymorphism", video_url: "https://example.com", class_notes_pdf: "https://example.com", book_pdf: "https://example.com", quiz_url: "https://example.com" },
  { id: 5, topic_id: "05", topic_name: "Collections Framework", level: "Intermediate", description: "Lists, sets, maps and queues", video_url: "https://example.com", quiz_url: "https://example.com" },
];
