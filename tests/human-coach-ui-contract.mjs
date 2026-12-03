import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [app, html, serviceWorker, consentPolicy] = await Promise.all([
  readFile(new URL("../app.js", import.meta.url), "utf8"),
  readFile(new URL("../index.html", import.meta.url), "utf8"),
  readFile(new URL("../service-worker.js", import.meta.url), "utf8"),
  readFile(new URL("../docs/HUMAN_COACH_AI_CONSENT.md", import.meta.url), "utf8")
]);

assert.match(app, /functions\.invoke\("human-coach"/, "chat UI calls the Supabase Human Coach function");
assert.match(app, /\$\$\("\.view"\)\.forEach/, "view navigation uses querySelectorAll");
assert.match(app, /\$\$\("\[data-view\]"\)\.forEach/, "view buttons use querySelectorAll");
assert.match(app, /\$\$\("\[data-view\]"\)\.forEach\(trigger=>trigger\.addEventListener\("click"/, "navigation controls have direct click handlers");
assert.doesNotMatch(app, /function coachChatReply\(/, "no canned reply may masquerade as an AI response");
assert.match(app, /COACH_AI_POLICY_VERSION\s*=\s*"human-coach-ai-v1"/, "client and server consent policy versions are explicit");
assert.match(app, /purpose:\s*"ai_processing"/, "AI processing consent is stored as a distinct purpose");
assert.match(app, /\.order\("decision_seq",\s*\{ascending:false\}\)/, "latest consent decision uses the monotonic database sequence");
assert.match(app, /coachConversation\.slice\(-10\)/, "only a bounded in-memory context is sent");
assert.match(app, /body:\{message:q,history\}/, "the current message and prior context are sent separately");
assert.doesNotMatch(app, /localStorage\.setItem\([^\n]*coachConversation/, "conversation history is not persisted locally");
assert.match(html, /id="coach-ai-consent"/, "consent panel exists in the chat view");
assert.match(html, /id="coach-ai-manage"/, "user can reopen and change the consent decision");
assert.match(html, /id="coach-chat-input" maxlength="2000"/, "chat input has the server-aligned message limit");
assert.match(html, /Le Human Coach IA n’est pas encore connecté/, "UI does not claim an unconfigured service is live");
assert.match(serviceWorker, /parisfit-shell-v39/, "PWA cache version is bumped");
assert.match(serviceWorker, /app\.js\?v=20261203-39/, "PWA precache points at the updated app bundle");
const consentOrderingMigration = await readFile(new URL("../supabase/migrations/20261203213000_parisfit_deterministic_consent_order.sql", import.meta.url), "utf8");
assert.match(consentOrderingMigration, /GENERATED ALWAYS AS IDENTITY/i);
assert.match(consentOrderingMigration, /decision_seq bigint/i);
assert.match(consentOrderingMigration, /max\(latest\.decision_seq\)/i);
assert.match(consentOrderingMigration, /activities_insert_with_latest_consent/i);
assert.match(consentOrderingMigration, /checkins_insert_with_latest_consent/i);
assert.match(consentOrderingMigration, /memory_insert_with_latest_consent/i);
assert.match(consentPolicy, /human-coach-ai-v1/, "consent policy version is documented");
assert.match(consentPolicy, /Zero Data Retention/, "provider retention caveat is documented");
assert.match(consentPolicy, /Audio brut/, "voice processing is explicitly out of scope until separate consent exists");

console.log("Human Coach UI consent and no-canned-reply contract: all assertions passed.");
