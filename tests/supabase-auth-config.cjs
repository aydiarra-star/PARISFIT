const assert = require("node:assert/strict");
const fs = require("node:fs");
(async () => {
  const { resolveParisfitSupabaseConfig } = await import("../supabase-auth-config.mjs");
  assert.equal(fs.existsSync("local-dev/supabase/migrations"), false, "local Auth stack must not inherit remote migration files");
  const production = resolveParisfitSupabaseConfig("parisfit.onrender.com");
  assert.equal(production.url, "https://iscgjhkzzpmrjexwxhpz.supabase.co");
  assert.match(production.publishableKey, /^sb_publishable_/);
  assert.throws(() => resolveParisfitSupabaseConfig("localhost"), /required on localhost/);
  assert.throws(() => resolveParisfitSupabaseConfig("127.0.0.1", {
    SUPABASE_URL: "https://iscgjhkzzpmrjexwxhpz.supabase.co",
    SUPABASE_PUBLISHABLE_KEY: "sb_publishable_wrong_target"
  }), /must be http:\/\/127\.0\.0\.1:54321/);
  assert.throws(() => resolveParisfitSupabaseConfig("localhost", {
    SUPABASE_URL: "http://127.0.0.1:54321",
    SUPABASE_PUBLISHABLE_KEY: "PASTE_LOCAL_PUBLISHABLE_OR_ANON_KEY_HERE"
  }), /real local Supabase/);
  assert.throws(() => resolveParisfitSupabaseConfig("localhost", {
    SUPABASE_URL: "http://127.0.0.1:54321",
    SUPABASE_PUBLISHABLE_KEY: "sb_secret_must_never_be_used_in_browser"
  }), /real local Supabase/);
  const local = resolveParisfitSupabaseConfig("localhost", {
    SUPABASE_URL: "http://127.0.0.1:54321/",
    SUPABASE_PUBLISHABLE_KEY: "local-test-key"
  });
  assert.equal(local.url, "http://127.0.0.1:54321");
  assert.equal(local.publishableKey, "local-test-key");
  console.log("PASS: production target is fixed; localhost requires a valid, separate local config and fails closed");
})().catch(error => { console.error(error); process.exitCode = 1; });
