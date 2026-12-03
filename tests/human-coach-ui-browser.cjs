const { chromium } = require("@playwright/test");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
  });
  const context = await browser.newContext({ serviceWorkers: "block" });
  const mockModule = `
    const state = { consent: null, calls: [], decisions: [] };
    globalThis.__supabaseMockState = state;
    export function createClient() {
      return {
        auth: {
          getSession: async () => ({ data: { session: { user: { id: "qa-user-1", email: "qa@example.test" } } }, error: null }),
          onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } })
        },
        from() {
          const query = {
            select() { return this; },
            eq() { return this; },
            order() { return this; },
            limit() { return this; },
            maybeSingle: async () => ({ data: state.consent, error: null }),
            insert: async (decision) => {
              state.decisions.push(decision);
              state.consent = { granted: decision.granted, policy_version: decision.policy_version };
              return { error: null };
            }
          };
          return query;
        },
        functions: {
          invoke: async (name, options) => {
            state.calls.push({ name, body: options.body });
            return { data: { reply: "Réponse IA simulée par le test." }, error: null };
          }
        }
      };
    }
  `;
  await context.route("https://esm.sh/**", route => route.fulfill({
    status: 200,
    contentType: "application/javascript; charset=utf-8",
    headers: { "access-control-allow-origin": "*" },
    body: mockModule
  }));
  const page = await context.newPage();
  await page.goto(process.env.PARISFIT_TEST_URL || "http://127.0.0.1:3000", { waitUntil: "domcontentloaded" });
  await page.locator('#view-today [data-view="coach"]').click();
  await page.waitForFunction(() => document.querySelector("#view-coach")?.classList.contains("active"));

  await page.locator("#coach-chat-input").fill("Bonjour Human Coach");
  await page.locator("#coach-chat-send").click();
  await page.waitForFunction(() => document.querySelector("#coach-ai-consent")?.hidden === false);
  assert.equal(await page.evaluate(() => globalThis.__supabaseMockState?.calls.length || 0), 0,
    "aucun message ne doit être transmis avant consentement");

  await page.locator('[data-ai-consent="grant"]').click();
  await page.getByText("Réponse IA simulée par le test.").waitFor();
  let state = await page.evaluate(() => globalThis.__supabaseMockState);
  assert.equal(state.decisions.length, 1);
  assert.equal(state.decisions[0].purpose, "ai_processing");
  assert.equal(state.decisions[0].granted, true);
  assert.equal(state.decisions[0].policy_version, "human-coach-ai-v1");
  assert.equal(state.calls.length, 1);
  assert.equal(state.calls[0].name, "human-coach");
  assert.equal(state.calls[0].body.message, "Bonjour Human Coach");
  assert.deepEqual(state.calls[0].body.history, []);

  await page.locator("#coach-ai-manage").click();
  await page.waitForFunction(() => document.querySelector("#coach-ai-consent")?.hidden === false);
  await page.locator('[data-ai-consent="deny"]').click();
  await page.locator("#coach-chat-input").fill("Question après révocation");
  await page.locator("#coach-chat-send").click();
  await page.waitForFunction(() => document.querySelector("#coach-ai-consent")?.hidden === false);
  state = await page.evaluate(() => globalThis.__supabaseMockState);
  assert.equal(state.decisions.length, 2);
  assert.equal(state.decisions[1].granted, false, "le refus doit être ajouté au registre append-only");
  assert.equal(state.calls.length, 1, "aucun nouvel appel IA après révocation");

  console.log("Human Coach browser consent flow: PASS (blocked before consent, enabled after grant, blocked after revocation).");
  await browser.close();
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
