import { DEMO_MODE } from "../../lib/supabase";
import { DEMO_PROBLEMS } from "../../lib/demo/demoData";

const API_URL =
  "https://script.google.com/macros/s/AKfycbyXkeCEf_anWTE88h1KAXVu5rPteygX5P0dkYiXNQCFVSOAcmHSQl74PogfTWlGmoZ4GQ/exec";

// Convert Google Sheets response into frontend-friendly objects
const normalizeProblem = (problem) => ({
  title: problem["Problem Title"] || "",
  slug: problem["Problem Slug"] || "",
  difficulty: problem["Difficulty"] || "",
  topic: problem["Topic"] || "",
  tags: problem["Tags"] || "",

  description: problem["Problem Description"] || "",
  inputFormat: problem["Input Format"] || "",
  outputFormat: problem["Output Format"] || "",
  constraints: problem["Constraints"] || "",

  sampleInput: problem["Sample Input"] || "",
  sampleOutput: problem["Sample Output"] || "",
  sampleExplanation: problem["Sample Explanation"] || "",

  starterCode: {
    cpp: problem["C++ Starter Code"] || "",
    java: problem["Java Starter Code"] || "",
    python: problem["Python Starter Code"] || "",
    javascript: problem["JavaScript Starter Code"] || "",
  },
});

const CACHE_MS = 60 * 1000;
let cache = { at: 0, promise: null };

const fetchProblems = async () => {
  if (DEMO_MODE) return DEMO_PROBLEMS;

  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error(`Unable to fetch problems (${response.status})`);
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error(data.error || "Invalid API response");
  }

  return data
    .map(normalizeProblem)
    .filter((problem) => problem.slug && problem.title);
};

// Fetch all published problems.
// Several components ask for the list on the same page, so share one request
// (and reuse the result for a minute) instead of hitting the API every time.
export const getProblems = ({ force = false } = {}) => {
  const fresh = cache.promise && Date.now() - cache.at < CACHE_MS;

  if (!force && fresh) return cache.promise;

  const promise = fetchProblems();
  cache = { at: Date.now(), promise };

  // Do not cache failures
  promise.catch(() => {
    if (cache.promise === promise) cache = { at: 0, promise: null };
  });

  return promise;
};

// Fetch a particular problem using slug
export const getProblemBySlug = async (slug) => {
  const problems = await getProblems();

  return (
    problems.find(
      (problem) => problem.slug.toLowerCase() === slug.toLowerCase()
    ) || null
  );
};