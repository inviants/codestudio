// ---------------------------------------------------------------------------
// LOCAL DEMO "SUPABASE" CLIENT  (only used when VITE_DEMO_MODE=true)
//
// A tiny in-browser stand-in for the parts of supabase-js this app uses:
//   auth, from().select/insert/update/delete/upsert, rpc, channel, functions
// Data is kept in localStorage so it survives a refresh. Nothing is ever sent
// to the real Supabase project.
// ---------------------------------------------------------------------------

import { DEMO_CREDENTIALS, DEMO_USER_ID, DEMO_PROBLEMS, DEMO_TESTS, buildSeedDb } from "./demoData";
import { processSubmission } from "../../../supabase/functions/_shared/submit.ts";

const DB_KEY = "cs-demo-db-v1";
const USERS_KEY = "cs-demo-users-v1";
const SESSION_KEY = "cs-demo-session-v1";

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const uid = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now()}-${Math.random().toString(16).slice(2)}`;

// ---- database ---------------------------------------------------------------

let db = read(DB_KEY, null);
if (!db) {
  db = buildSeedDb();
  write(DB_KEY, db);
}
const persist = () => write(DB_KEY, db);

class QueryBuilder {
  constructor(table) {
    this.table = table;
    this.action = "select";
    this.filters = [];
    this.sort = null;
    this.payload = null;
    this.options = {};
    this.selectOpts = {};
    this.returning = false;
    this.mode = "many"; // many | single | maybeSingle
  }

  select(_columns, opts = {}) {
    if (this.action === "select") this.selectOpts = opts;
    else this.returning = true;
    return this;
  }
  insert(rows) { this.action = "insert"; this.payload = rows; return this; }
  update(values) { this.action = "update"; this.payload = values; return this; }
  upsert(rows, opts = {}) { this.action = "upsert"; this.payload = rows; this.options = opts; return this; }
  delete() { this.action = "delete"; return this; }

  eq(column, value) {
    this.filters.push((row) => String(row[column]) === String(value));
    return this;
  }
  order(column, { ascending = true } = {}) {
    this.sort = { column, ascending };
    return this;
  }
  single() { this.mode = "single"; return this; }
  maybeSingle() { this.mode = "maybeSingle"; return this; }

  then(resolve, reject) {
    return Promise.resolve(this.run()).then(resolve, reject);
  }

  run() {
    const rows = (db[this.table] ||= []);
    const match = (row) => this.filters.every((fn) => fn(row));
    if (this.action === "select") {
      let result = rows.filter(match);
      if (this.sort) {
        const { column, ascending } = this.sort;
        result = [...result].sort((a, b) =>
          a[column] > b[column] ? (ascending ? 1 : -1) : a[column] < b[column] ? (ascending ? -1 : 1) : 0
        );
      }
      if (this.selectOpts.head) {
        return { data: null, count: result.length, error: null };
      }
      return this.finish(result, result.length);
    }

    if (this.action === "insert") {
      const list = Array.isArray(this.payload) ? this.payload : [this.payload];
      const created = list.map((r) => ({
        id: uid(),
        created_at: new Date().toISOString(),
        ...(this.table === "submissions" ? { submitted_at: new Date().toISOString() } : {}),
        ...r,
      }));
      rows.push(...created);
      persist();
      emitChange(this.table);
      return this.finish(created);
    }

    if (this.action === "upsert") {
      const keys = String(this.options.onConflict || "id").split(",");
      const list = Array.isArray(this.payload) ? this.payload : [this.payload];
      list.forEach((r) => {
        const existing = rows.find((row) => keys.every((k) => row[k] === r[k]));
        if (!existing) rows.push({ id: uid(), created_at: new Date().toISOString(), ...r });
        else if (!this.options.ignoreDuplicates) Object.assign(existing, r);
      });
      persist();
      return this.finish([]);
    }

    if (this.action === "update") {
      const result = rows.filter(match);
      result.forEach((row) => Object.assign(row, this.payload));
      persist();
      return this.finish(result);
    }

    if (this.action === "delete") {
      db[this.table] = rows.filter((row) => !match(row));
      persist();
      emitChange(this.table);
      return { data: null, error: null };
    }

    return { data: null, error: null };
  }

  finish(result, count) {
    if (this.mode === "single") {
      return result.length
        ? { data: result[0], error: null }
        : { data: null, error: { message: "No rows found" } };
    }
    if (this.mode === "maybeSingle") {
      return { data: result[0] ?? null, error: null };
    }
    return { data: result, count, error: null };
  }
}

// ---- realtime channels (no-op; callers also poll / refetch) -------------------

const changeListeners = new Set();
const emitChange = (table) => changeListeners.forEach((fn) => fn(table));

const makeChannel = () => {
  const handlers = [];
  const channel = {
    on(_type, config, callback) {
      handlers.push({ table: config?.table, callback });
      return channel;
    },
    subscribe() {
      const listener = (table) =>
        handlers.forEach((h) => (!h.table || h.table === table) && h.callback({}));
      channel._listener = listener;
      changeListeners.add(listener);
      return channel;
    },
  };
  return channel;
};

// ---- auth -----------------------------------------------------------------

const authListeners = new Set();

const loadUsers = () => {
  const users = read(USERS_KEY, null);
  if (users) return users;
  const seeded = [
    {
      id: DEMO_USER_ID,
      email: DEMO_CREDENTIALS.email,
      password: DEMO_CREDENTIALS.password,
      user_metadata: { full_name: "Demo Student" },
    },
  ];
  write(USERS_KEY, seeded);
  return seeded;
};

const publicUser = (u) =>
  u && {
    id: u.id,
    email: u.email,
    user_metadata: u.user_metadata,
    email_confirmed_at: new Date().toISOString(),
    app_metadata: { provider: "email" },
  };

const currentSession = () => {
  const stored = read(SESSION_KEY, null);
  if (!stored) return null;
  const user = loadUsers().find((u) => u.id === stored.userId);
  return user ? { access_token: "demo-token", user: publicUser(user) } : null;
};

const notifyAuth = (event) => {
  const session = currentSession();
  authListeners.forEach((fn) => fn(event, session));
};

const auth = {
  async getSession() {
    return { data: { session: currentSession() }, error: null };
  },

  onAuthStateChange(callback) {
    authListeners.add(callback);
    return {
      data: { subscription: { unsubscribe: () => authListeners.delete(callback) } },
    };
  },

  async signInWithPassword({ email, password }) {
    const user = loadUsers().find(
      (u) => u.email.toLowerCase() === String(email).trim().toLowerCase() && u.password === password
    );
    if (!user) {
      return { data: { user: null, session: null }, error: { message: "Invalid login credentials" } };
    }
    write(SESSION_KEY, { userId: user.id });
    notifyAuth("SIGNED_IN");
    return { data: { user: publicUser(user), session: currentSession() }, error: null };
  },

  // Demo sign-up: account is created and confirmed instantly (no email step).
  async signUp({ email, password, options }) {
    const users = loadUsers();
    if (users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
      return { data: { user: null, session: null }, error: { message: "User already registered" } };
    }
    const fullName = options?.data?.full_name || String(email).split("@")[0];
    const user = { id: uid(), email, password, user_metadata: { full_name: fullName } };
    users.push(user);
    write(USERS_KEY, users);
    (db.profiles ||= []).push({
      id: user.id,
      full_name: fullName,
      username: String(email).split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, "_").slice(0, 20),
      created_at: new Date().toISOString(),
    });
    persist();
    write(SESSION_KEY, { userId: user.id });
    notifyAuth("SIGNED_IN");
    return { data: { user: publicUser(user), session: currentSession() }, error: null };
  },

  async signInWithOAuth() {
    return { data: null, error: { message: "Google sign-in is disabled in local demo mode." } };
  },

  async signOut() {
    localStorage.removeItem(SESSION_KEY);
    notifyAuth("SIGNED_OUT");
    return { error: null };
  },

  async resetPasswordForEmail() {
    return { data: {}, error: null };
  },

  async updateUser({ password, data }) {
    const session = currentSession();
    if (!session) return { data: null, error: { message: "Not authenticated" } };
    const users = loadUsers();
    const user = users.find((u) => u.id === session.user.id);
    if (password) user.password = password;
    if (data) user.user_metadata = { ...user.user_metadata, ...data };
    write(USERS_KEY, users);
    notifyAuth("USER_UPDATED");
    return { data: { user: publicUser(user) }, error: null };
  },
};

// ---- public client ----------------------------------------------------------

export const demoSupabase = {
  auth,
  from: (table) => new QueryBuilder(table),

  async rpc(name) {
    if (name === "get_public_leaderboard_submissions") {
      return {
        data: db.submissions
          .filter((s) => String(s.status).toLowerCase() === "accepted")
          .map(({ user_id, problem_id, status }) => ({ user_id, problem_id, status })),
        error: null,
      };
    }
    return { data: null, error: { message: `Unknown demo rpc: ${name}` } };
  },

  channel: () => makeChannel(),
  removeChannel(channel) {
    if (channel?._listener) changeListeners.delete(channel._listener);
  },

  functions: {
    async invoke(name, { body } = {}) {
      // Demo accounts are always "approved" for Code Studio access.
      if (name === "verify-code-studio-access") {
        return { data: { success: true, allowed: true }, error: null };
      }

      // Local stand-in for the `judge-submission` Edge Function. It runs the SAME
      // pipeline (supabase/functions/_shared/submit.ts) as the real server; only the
      // storage is the in-browser demo database instead of Postgres.
      if (name === "judge-submission") {
        const session = currentSession();

        if (!session) {
          return httpError(401, "Please log in to submit.");
        }

        // Lazy import: avoids a circular import with the services that use this client.
        const { executeCode } = await import("../../dsaprob/services/judge0Service");

        const deps = {
          getTests: async (problemId) => {
            const problem = DEMO_PROBLEMS.find((p) => p.slug === problemId);
            const tests = [];
            if (problem?.sampleOutput) {
              tests.push({ input: problem.sampleInput || "", output: problem.sampleOutput, hidden: false });
            }
            (DEMO_TESTS[problemId] || []).forEach((t) => tests.push({ ...t, hidden: true }));
            return tests;
          },
          countRecent: async (userId, sinceIso) =>
            db.submissions.filter((s) => s.user_id === userId && s.submitted_at >= sinceIso).length,
          run: (args) => executeCode(args),
          saveSubmission: async (row) => {
            const saved = { id: uid(), submitted_at: new Date().toISOString(), ...row };
            db.submissions.push(saved);
            persist();
            emitChange("submissions");
            return {
              id: saved.id,
              language: saved.language,
              status: saved.status,
              submitted_at: saved.submitted_at,
              code: saved.code,
            };
          },
          markSolved: async (userId, problemId) => {
            const rows = (db.user_solved_problems ||= []);
            if (!rows.some((r) => r.user_id === userId && r.problem_id === problemId)) {
              rows.push({ id: uid(), user_id: userId, problem_id: problemId });
              persist();
            }
          },
        };

        const result = await processSubmission(deps, session.user.id, body);
        return result.status === 200
          ? { data: result.body, error: null }
          : httpError(result.status, result.body.error);
      }

      return { data: null, error: { message: `Unknown demo function: ${name}` } };
    },
  },
};

// Mimics supabase-js FunctionsHttpError (message + a Response-like `context`)
function httpError(status, message) {
  return {
    data: null,
    error: {
      message: "Edge Function returned a non-2xx status code",
      context: { status, json: async () => ({ error: message }) },
    },
  };
}
