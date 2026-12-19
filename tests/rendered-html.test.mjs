import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { BASE_PATH } from "../lib/base-path.ts";
import { SERVER_NAMES } from "../lib/install-copy.ts";

async function loadWorker() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker;
}

async function render(headers = {}, pathname = `${BASE_PATH}/`) {
  const worker = await loadWorker();

  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html", ...headers },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

/** Every internal href the shipped pages point at. */
function internalLinks(html) {
  const found = new Set();
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    if (href.startsWith(BASE_PATH)) found.add(href.split("#")[0]);
  }
  return [...found];
}

test("renders public privacy, terms, and support routes", async () => {
  const home = await (await render()).text();
  for (const route of ["privacy", "terms", "support"])
    assert.match(home, new RegExp(`href="${BASE_PATH}/${route}/"`));

  const privacy = await (await render({}, `${BASE_PATH}/privacy/`)).text();
  assert.match(privacy, /Privacy policy/);
  assert.match(privacy, /OpenRouter/);
  assert.match(privacy, /operated by Natthawut Phurahong/);
  assert.match(privacy, /left inactive for an extended period \(currently about 21 days\)/);
  assert.match(privacy, /Handoff notes are not embedded or sent to OpenRouter/);
  assert.match(privacy, /Stytch processes sign-in and session data/);
  assert.match(privacy, /RevenueCat processes a derived customer identifier/);
  assert.match(privacy, /24 hours by default/);

  const terms = await (await render({}, `${BASE_PATH}/terms/`)).text();
  assert.match(terms, /Terms of use/);
  assert.match(terms, /short-lived handoff notes/);

  const support = await (await render({}, `${BASE_PATH}/support/`)).text();
  assert.match(support, /Human support/i);
  assert.match(support, /support@living-memory\.app/);
});

test("ships the world scene as a direct compressed hero asset", async () => {
  const pageHtml = await (await render()).text();
  const art = await readFile(
    new URL("../public/brand/lme-world-table.webp", import.meta.url),
  );

  assert.match(
    pageHtml,
    new RegExp(`src="${BASE_PATH}/brand/lme-world-table\\.webp"`),
  );
  assert.doesNotMatch(pageHtml, /_next\/image[^"]*lme-world/);
  // 250 KB, not the old 150: the table scene is dense watercolor edge to edge
  // (the old asset was ~40% flat paper and compressed accordingly). Phones
  // still load the 97 KB tall crop, not this.
  assert.ok(art.byteLength < 250_000, "hero art should stay below 250 KB");
});

test("bounds and covers the hero scene instead of tinting the whole page", async () => {
  const html = await (await render()).text();
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(html, /class="hero"[\s\S]*?class="world-env"[\s\S]*?class="hero__inner"/);
  assert.match(css, /\.world-env\s*\{[\s\S]*?position:\s*absolute;/);
  assert.match(css, /\.world-env__scene\s*\{[\s\S]*?object-fit:\s*cover;/);
  assert.match(css, /\.hero\s*\{[\s\S]*?overflow:\s*clip;/);
});

test("keeps the worker image optimizer compatible with Next image URLs", async () => {
  const observed = { assetPath: null, width: null, format: null };
  const worker = await loadWorker();
  const response = await worker.fetch(
    new Request("http://localhost/_next/image?url=%2Fbrand%2Flme-whale.png&w=640&q=75", {
      headers: { accept: "image/webp" },
    }),
    {
      ASSETS: {
        fetch: async (request) => {
          observed.assetPath = new URL(request.url).pathname;
          return new Response(new Uint8Array([137, 80, 78, 71]), {
            headers: { "content-type": "image/png" },
          });
        },
      },
      IMAGES: {
        input: () => ({
          transform: ({ width }) => {
            observed.width = width;
            return {
              output: async ({ format }) => {
                observed.format = format;
                return {
                  response: () =>
                    new Response("optimized", {
                      headers: { "content-type": format },
                    }),
                };
              },
            };
          },
        }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );

  assert.equal(response.status, 200);
  assert.equal(observed.assetPath, "/brand/lme-whale.png");
  assert.equal(typeof observed.width, "number");
  assert.equal(observed.format, "image/webp");
});

test("derives absolute social image URLs from the request host", async () => {
  const response = await render({
    "x-forwarded-proto": "https",
    "x-forwarded-host": "preview.example.test",
  });
  const html = await response.text();
  assert.match(
    html,
    new RegExp(
      `property="og:image"[^>]+https://preview\\.example\\.test${BASE_PATH}/og\\.jpg`,
    ),
  );
  assert.match(
    html,
    new RegExp(
      `name="twitter:image"[^>]+https://preview\\.example\\.test${BASE_PATH}/og\\.jpg`,
    ),
  );
});

test("rejects untrusted forwarded origins in social metadata", async () => {
  const response = await render({
    "x-forwarded-proto": "javascript",
    "x-forwarded-host": "preview.example.test/@attacker",
  });
  const html = await response.text();
  assert.doesNotMatch(html, /javascript:/i);
  assert.doesNotMatch(html, /@attacker/i);
});

test("leads with a journal, an interview and the Thai entrance", async () => {
  const html = await (await render()).text();
  assert.match(html, /<title>Living Memory — Your Private Time Capsule Library<[/]title>/);
  assert.ok(html.includes('href="https://living-memory.app/?from=viibe-write">Write a memory'));
  assert.ok(html.includes('href="https://living-memory.app/chatgpt?from=viibe-talk"'));
  assert.ok(html.includes('href="https://living-memory.app/th?from=viibe-th"'));
  assert.ok(html.includes('href="https://living-memory.app/desktop?from=viibe-start"'));
  assert.ok(html.indexOf("Write a memory") < html.indexOf("Developer setup"));
  assert.match(html, /Living Memory is an Intergenerational Memory System/);
  assert.match(html, /If someone took over your orchard tomorrow/);
  assert.doesNotMatch(html, /You are on the first version/);
});

test("gives a phone a menu, and both sizes a way to sign in", async () => {
  const html = await (await render()).text();

  // A paying visitor could not find the way back in on a phone: the inline nav
  // wrapped and there was no account entry anywhere.
  assert.match(html, /<details class="nav-menu">/);
  // Both sizes now say it. The desktop link used to read a bare "Sign in",
  // which is the wrong word for the page that is also the account and billing
  // surface — the only way back for someone who already pays.
  assert.doesNotMatch(html, new RegExp(`href="${BASE_PATH}/keep/">Sign in<`));
  // Desktop nav and the phone menu both carry it (the RSC payload repeats the
  // markup, so count only that it is present on both, not how many times).
  assert.match(html, /class="text-link" href="[^"]*\/keep\/">Account &amp; billing</);
  assert.match(html, /class="nav-menu__account" href="[^"]*\/keep\/">Account &amp; billing</);
  // The menu opens without JavaScript, so it works before hydration.
  assert.match(html, /<summary aria-label="Menu">/);
});

test("header exposes stable product destinations instead of the whole feature list", async () => {
  const html = await (await render()).text();

  for (const [label, href] of [
    ["How it works", "https://living-memory.app/reading?from=legacy-nav-how"],
    ["Explore", "https://living-memory.app/lobby/explore?from=legacy-nav-explore"],
    ["Docs", "https://living-memory.app/setup?from=legacy-nav-docs"],
  ]) {
    assert.ok(html.includes(`href="${href}">${label}</`), `${label} link is missing`);
  }

  // Pricing and known issues remain available on a phone without crowding the
  // desktop header with every destination the product owns.
  assert.ok(
    html.includes(
      'href="https://living-memory.app/pricing?from=legacy-mobile-pricing">Pricing<',
    ),
    "mobile pricing link is missing",
  );
  assert.ok(
    html.includes(
      'href="https://living-memory.app/reading?from=legacy-mobile-known-issues#known-issues">Known issues<',
    ),
    "mobile known-issues link is missing",
  );
});

test("footer separates product, exploration, developer, and trust destinations", async () => {
  const html = await (await render()).text();

  for (const title of ["Product", "Explore", "Developers", "Trust &amp; company"]) {
    assert.ok(html.includes(`aria-label="${title}">`), `${title} footer column is missing`);
  }

  for (const [label, href] of [
    ["How it works", "https://living-memory.app/reading?from=legacy-footer-how"],
    ["ChatGPT", "https://living-memory.app/chatgpt?from=viibe-footer-chat"],
    ["Desktop", "https://living-memory.app/desktop?from=viibe-footer-desktop"],
    ["Pricing", "https://living-memory.app/pricing?from=legacy-footer-pricing"],
    [
      "Public rooms & Time Capsule",
      "https://living-memory.app/lobby/explore?from=legacy-footer-explore",
    ],
    [
      "Enter a room address",
      "https://living-memory.app/theatre?from=legacy-footer-theatre",
    ],
    ["Guides", "https://living-memory.app/setup?from=legacy-footer-docs"],
    ["CLI", "https://cli.living-memory.app"],
    [
      "Engine on npm",
      "https://www.npmjs.com/package/@nature-labs/living-memory-engine",
    ],
    ["Local MCP on npm", "https://www.npmjs.com/package/@nature-labs/lme-mcp"],
    [
      "JavaScript SDK on npm",
      "https://www.npmjs.com/package/@nature-labs/living-memory-js",
    ],
    ["Engine source", "https://github.com/v1b3x0r/living-memory-engine"],
    ["What's new", "https://living-memory.app/whats-new?from=legacy-footer-whats-new"],
    [
      "Known issues",
      "https://living-memory.app/reading?from=legacy-footer-known-issues#known-issues",
    ],
    ["Status", "https://status.viibe.to/living-memory"],
    ["Security", "https://viibe.to/.well-known/security.txt"],
  ]) {
    const renderedLabel = label
      .replaceAll("&", "&amp;")
      .replaceAll("'", "&#x27;");
    assert.ok(
      html.includes(`href="${href}">${renderedLabel}</`),
      `${label} link is missing`,
    );
  }

  // Privacy, Terms, and Support stay on this site where they are served; the
  // current Launcher has a consolidated policy document, but this pass is not
  // allowed to change policy routing.
  for (const route of ["privacy", "terms", "support"]) {
    assert.match(html, new RegExp(`href="${BASE_PATH}/${route}/"`));
  }
});

test("shows what happened on 15 August without printing a room id", async () => {
  const html = await (await render()).text();

  assert.match(html, /What happened on 15 August/);
  // Every row is one event with a real clock time, and each actor is marked as
  // its own application — that they are different vendors is the whole claim.
  for (const [time, actor] of [
    ["00:07", "Cursor"],
    ["07:01", "Cursor"],
    ["08:46", "ChatGPT"],
    ["09:31", "Claude Code"],
  ]) {
    assert.match(
      html,
      new RegExp(`${time}</time><span class="pill">${actor}</span>`),
      `${actor} should be a pill on the ${time} row`,
    );
  }
  assert.match(html, /wrote a memory into a room\./);
  assert.match(html, /read it back, word for word\./);
  assert.match(html, /nine seconds after a five-word question\./);
  assert.match(html, /Different vendor, different machine\./);
  // Nothing on this list that we have not actually run.
  for (const untested of ["Codex", "Hermes", "OpenClaw"])
    assert.doesNotMatch(html, new RegExp(`pill">${untested}`), untested);
  assert.match(html, /You didn&#x27;t copy anything\.|You didn't copy anything\./);
  assert.match(html, /A session is just a window into it\./);
  assert.match(html, new RegExp(`href="${BASE_PATH}/whats-new/agents-hand-work/"`));
});

test("never bakes a room into the markup", async () => {
  const html = await (await render()).text();

  // A real room id is minted client-side after the click. The only room-shaped
  // string allowed in the document is the <token> placeholder.
  assert.doesNotMatch(html, /\/t\/ons_[0-9a-f]+\/mcp/);
  assert.match(html, /Room URL appears here after you click\./);
});

test("keeps steps 1 and 3 identical for every client, and warns about the two rails", async () => {
  const html = await (await render()).text();

  assert.match(html, /1 · The installer|>1<\/span>/);
  assert.match(html, /Open a room/);
  assert.match(html, /No signup\. Free, and it stays while you use it\./);
  assert.match(html, /Now do it again — in a second app/);
  assert.match(html, /That is the whole product\./);
  assert.match(
    html,
    /First app remembers\. Second app recalls\. Same world\./,
  );
  assert.match(html, /Cloud and Local are different worlds\. They do not sync\./);
  assert.match(
    html,
    /Free rooms stay while they&#x27;re used\.|Free rooms stay while they're used\./,
  );
  assert.match(
    html,
    /Inactive rooms are eventually forgotten, and cannot be migrated to a paid world\./,
  );
  // The client chooser uses the complete ARIA tab pattern: one tab stop, arrow
  // navigation handled by the component, and a real tabpanel element nested
  // inside the ordered-list item rather than replacing its list semantics.
  assert.match(html, /class="client-tabs-shell">[\s\S]*?role="tablist" aria-label="MCP client"/);
  assert.match(html, /class="scroll-cue scroll-cue--clients" aria-hidden="true">[\s\S]*?Swipe for more clients/);
  assert.match(html, /role="tablist" aria-label="MCP client"/);
  assert.match(html, /id="tab-chatgpt" aria-selected="true" aria-controls="step-two" tabindex="0"/);
  assert.match(html, /id="tab-cursor" aria-selected="false" aria-controls="step-two" tabindex="-1"/);
  assert.match(html, /<li class="step"><div id="step-two" class="step__tabpanel" role="tabpanel" aria-labelledby="tab-chatgpt" tabindex="0"/);
  // Every client tab is reachable, and each server is named distinctly.
  for (const tab of ["ChatGPT", "Cursor", "Claude Code", "Any MCP client"])
    assert.match(html, new RegExp(tab));
  // The name is the KIND, so a person can extend it into room-library when they
  // connect a second one. Asserted through the constant rather than the literal:
  // this test is about the page teaching A name, and install-copy owns which.
  assert.match(html, new RegExp(SERVER_NAMES.room));
  assert.doesNotMatch(html, /lm-room/);
});

test("distinguishes device storage, online expiry and visitor access", async () => {
  const html = await (await render()).text();
  assert.match(html, /Signing in does not upload them/);
  assert.match(html, /21 days of inactivity/);
  assert.match(html, /including later additions/);
  assert.ok(html.includes('href="https://living-memory.app/?from=viibe-library#my-capsules"'));
  assert.ok(html.includes('href="https://living-memory.app/pricing?from=viibe-pricing"'));
  assert.doesNotMatch(html, /[$]9.month|Buy this when/);
});

test("says on the landing page what does not work", async () => {
  const html = await (await render()).text();

  assert.match(html, /Known issues/);
  assert.match(html, /support@living-memory\.app/);
  assert.match(html, new RegExp(`href="${BASE_PATH}/known-issues/"`));
  // The mockup's placeholder address is not a decision.
  assert.doesNotMatch(html, /example\.com/);
  // support@living-memory.app receives through Resend, whose MX sits on the apex
  // (moved off support@viibe.to on 2026-09-07 so every address a customer meets
  // for this product is on the product's own domain). Two things changed with it
  // and both matter to whoever edits this page next: Resend accepts ANY address
  // on the domain, so a typo no longer bounces — it silently succeeds and lands
  // somewhere nobody reads. And there is no forwarding webhook yet, so mail
  // arrives in the Resend inbox rather than a mailbox: printing a second address
  // here is cheap to do and expensive to notice.
  assert.doesNotMatch(html, /getsquish\.app/);
});

test("ships no unshipped promises and no live room id anywhere", async () => {
  const routes = [
    `${BASE_PATH}/`,
    `${BASE_PATH}/known-issues/`,
    `${BASE_PATH}/whats-new/agents-hand-work/`,
  ];

  for (const route of routes) {
    const html = await (await render({}, route)).text();
    // "COMING SOON" is the sin, not the word "coming" — the write-up says
    // clients were "coming and going", which is a report, not a promise.
    assert.doesNotMatch(html, /coming soon|COMING NEXT/i, route);
    assert.doesNotMatch(html, /example\.com/, route);
    assert.doesNotMatch(html, /room 67c/i, route);
  }
});

test("every internal link in the shipped pages resolves", async () => {
  const routes = [
    `${BASE_PATH}/`,
    `${BASE_PATH}/known-issues/`,
    `${BASE_PATH}/whats-new/agents-hand-work/`,
    `${BASE_PATH}/keep/`,
  ];
  const targets = new Set();

  for (const route of routes)
    for (const href of internalLinks(await (await render({}, route)).text()))
      targets.add(href);

  // Only page routes go through the router; files (a stylesheet, SKILL.md,
  // llms.txt) come from ASSETS, which this harness stubs out as 404.
  const served = [...targets].filter(
    (href) => !href.startsWith(`${BASE_PATH}/_next/`) && !/\.[a-z0-9]+$/i.test(href.replace(/\/$/, "")),
  );
  assert.ok(served.length >= 7, `expected internal links, got ${served.length}`);

  for (const href of served) {
    const response = await render({}, href);
    assert.equal(response.status, 200, `${href} did not resolve`);
  }
});

test("known issues admits when nothing is broken, with dates", async () => {
  const html = await (await render({}, `${BASE_PATH}/known-issues/`)).text();

  assert.match(html, /Known issues/);
  assert.match(html, /A free room that reaches a limit blocks recovery too/);
  assert.match(html, /Posted 2026-08-29/);
  assert.match(html, /Posted 2026-08-15 · Resolved 2026-08-23/);
  // The page claims an empty board only when the board is empty.
  assert.doesNotMatch(html, /Nothing is on this page right now/);
  // The server's own error tells a stuck owner to go install the OSS server.
  // The page exists partly to contradict that, so it must never repeat it as
  // advice: a different install does not recover the room they already have.
  assert.doesNotMatch(html, /is not a recovery path for a room you already have[\s\S]{0,80}install it/i);
  // The resolved note must not read as a live limitation.
  assert.doesNotMatch(html, /cannot open a One Night room/);
  assert.match(html, /maintained by hand, not generated/);
});

test("the write-up keeps the failure in", async () => {
  const html = await (await render({}, `${BASE_PATH}/whats-new/agents-hand-work/`)).text();

  assert.match(html, /Agents can now hand work to each other/);
  assert.match(html, /EACCES: permission denied/);
  assert.match(html, /LANTERN-OTTER-9/);
  assert.match(html, /AMBER-FINCH-7/);
  assert.match(html, /This is a lab note, not a launch\./);
  assert.match(html, /Living Memory has zero\s+external users\./);
  assert.match(html, new RegExp(`href="${BASE_PATH}/known-issues/"`));
});

test("gives agents the same operating guide through llms.txt", async () => {
  const response = await render({}, "/llms.txt");
  const body = await response.text();

  assert.equal(response.status, 200);
  assert.match(
    body,
    /https:\/\/viibe\.to\/living-memory\/skills\/living-memory\/SKILL\.md/,
  );
  assert.match(body, /fresh session or client/i);
  assert.match(body, /same-session readback/i);
  // Payment truth: self-serve at /keep, agents must not push purchase or
  // promise ONS→paid migration.
  assert.match(body, /\$9\/month/);
  assert.match(body, /living-memory\/keep/);
  assert.match(body, /do not push purchase/i);
  assert.match(body, /do NOT migrate/);
});

test("a one-tap feedback box sits where people get stuck, and stays quiet on the landing", async () => {
  // Full card on /support — the destination every "tell us" link points at.
  const support = await (await render({}, `${BASE_PATH}/support/`)).text();
  assert.match(support, /data-c="FeedbackBox"/);
  assert.match(support, /Something failed/);
  assert.match(support, /aria-pressed="false"[^>]*class="feedback-box__chip/);
  assert.match(support, /One tap is enough/);

  // Unobtrusive opener on the landing: a passer-by sees one quiet line,
  // never the full card.
  const landing = await (await render({}, `${BASE_PATH}/`)).text();
  assert.match(landing, /Something broke\? Tell us/);
  assert.doesNotMatch(landing, /One tap is enough/);
});

test("tells agents plainly that the only sign-in is Living Memory (/auth.md + api-catalog)", async () => {
  const auth = await render({}, "/auth.md");
  const authBody = await auth.text();
  assert.equal(auth.status, 200);
  assert.match(auth.headers.get("content-type"), /text\/markdown/);
  assert.match(authBody, /no\s+site-wide account and no\s+umbrella login/i);
  assert.match(authBody, /dynamic client registration/);
  assert.match(authBody, /401 with a\s+WWW-Authenticate/);
  assert.match(authBody, /lme\.viibe\.to\/ons\/new/);
  // The purchase boundary llms.txt holds also holds here.
  assert.match(authBody, /must not push\s+the purchase/i);

  const cat = await render({}, "/.well-known/api-catalog");
  assert.equal(cat.status, 200);
  assert.match(cat.headers.get("content-type"), /linkset\+json/);
  const linkset = JSON.parse(await cat.text());
  assert.equal(linkset.linkset[0].anchor, "https://lme.viibe.to/mcp");
});

test("publishes a security contact through /.well-known/security.txt", async () => {
  const response = await render({}, "/.well-known/security.txt");
  const body = await response.text();

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/plain/);
  assert.match(body, /Contact: mailto:support@living-memory\.app/);
  // RFC 9116 requires Expires, and it must still be in the future — a stale
  // date reads as an unmaintained security contact.
  const expires = body.match(/Expires: (.+)/)?.[1];
  assert.ok(expires, "security.txt is missing its Expires line");
  assert.ok(new Date(expires).getTime() > Date.now(), "security.txt Expires is in the past");
  assert.match(body, /Canonical: https:\/\/viibe\.to\/\.well-known\/security\.txt/);
});

test("every shipped page carries its own share card and a canonical that does not redirect", async () => {
  const pages = [
    { path: `${BASE_PATH}/`, title: "Living Memory — Your Private Time Capsule Library" },
    { path: `${BASE_PATH}/known-issues/`, title: "Known issues — Living Memory" },
    {
      path: `${BASE_PATH}/whats-new/agents-hand-work/`,
      title: "Agents can now hand work to each other — Living Memory",
    },
  ];

  for (const page of pages) {
    const response = await render({}, page.path);
    assert.equal(response.status, 200, `${page.path} should be the final URL`);
    const html = await response.text();

    const meta = (property) =>
      html.match(
        new RegExp(`<meta property="${property}" content="([^"]*)"`),
      )?.[1];
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];

    // A share of any page must describe THAT page — sub-pages used to inherit
    // the landing card, so /known-issues advertised the landing page instead.
    assert.equal(meta("og:title"), page.title, `og:title on ${page.path}`);
    assert.ok((meta("og:description") ?? "").length > 40, `og:description on ${page.path}`);
    assert.match(meta("og:image") ?? "", /\/og\.jpg$/, `og:image on ${page.path}`);
    assert.match(html, /name="twitter:card" content="summary_large_image"/);

    // Canonical and og:url are the frozen URL every registry hardcodes: one
    // origin, and a trailing slash, so nothing points at a redirect.
    for (const [label, value] of [["og:url", meta("og:url")], ["canonical", canonical]]) {
      assert.equal(value, `https://viibe.to${page.path}`, `${label} on ${page.path}`);
      assert.ok(value?.endsWith("/"), `${label} must end in a slash`);
    }
  }
});

test("the bare landing path redirects to the canonical one, permanently", async () => {
  const response = await render({}, BASE_PATH);
  assert.equal(response.status, 301);
  assert.match(response.headers.get("location") ?? "", new RegExp(`${BASE_PATH}/$`));
});

test("llms.txt states the tool surface that actually ships", async () => {
  const body = await (await render({}, "/llms.txt")).text();

  // Named tools, never a count. `/eleven tools/` used to stand here and stayed green through the
  // day a twelfth shipped; tests/llms-tools.test.ts now holds the list-vs-document check, and this
  // one only confirms the served response carries it. world_raise is listed because it is the
  // newest and therefore the one a stale document drops first.
  for (const tool of [
    "client_mint", "client_list", "client_revoke", "world_list", "handoff_list", "world_raise",
  ])
    assert.match(body, new RegExp(tool), tool);
  // The vocabulary, the limitation, and the adoption fact all have to be here:
  // a crawler often reads this file and nothing else.
  assert.match(body, /A \*\*room\*\* is the free instance/);
  assert.match(body, /A \*\*world\*\* is the same place that does not end/);
  // The 2026-08-22 rule, pinned in BOTH directions. The positive alone would have
  // passed while three separate sentences elsewhere in this same file still said
  // handoff is what makes a world — which is how an agent ends up with contradictory
  // guidance from one document. The negative is the half that catches a stale copy.
  // Superseded 2026-08-29: the landing page now states the free room's budget,
  // so llms.txt saying "not capability" made two surfaces disagree — and this
  // is the file Glama and PulseMCP crawl, so it is the one that travels.
  // Superseded again 2026-09-05, and the intent kept while the wording went. "not capability"
  // became false the day world_raise shipped: a room genuinely cannot reach a human, because no
  // human is attached to one. What the 2026-08-22 rule was defending is that MEMORY AND HANDOFF
  // are not the paid part — so that is what is asserted now, alongside the negative guards below
  // which are the half that catches a stale copy riding back in.
  assert.match(body, /Memory and handoff work identically in both/);
  assert.match(body, /not a feature held back for payment/);
  // Whitespace-tolerant on purpose: the previous form pinned where the line happened to wrap,
  // so rewording the paragraph around it failed the test for a reason that had nothing to do
  // with the claim. What matters is that the room's budget is stated, not where it breaks.
  assert.match(body, /about 16\s+memories in total, 300 operations each day/);
  assert.doesNotMatch(body, /a room can do everything a world can/);
  assert.match(body, /Handoff is NOT a paid feature/);
  assert.doesNotMatch(body, /handoff is what\nmakes that true/);
  assert.doesNotMatch(body, /where handoff and minted client keys exist/);
  assert.doesNotMatch(body, /no handoff/);
  // Flipped 2026-08-27 (A159 shipped): the limitation came down, and the
  // negative guard keeps the stale sentence from riding back in.
  assert.doesNotMatch(body, /cannot currently add a trial room/);
  assert.match(body, /came down on 2026-08-23/);
  assert.match(body, /no external users as of 2026-08-15/);
});

// Self-service billing. The promise "cancel anytime" is only true if there is
// somewhere on the site to do it; before this, both policy pages sent a paying
// customer hunting for an old email or into the founder's inbox.
test("the policy pages send a subscriber to the account page first, not to email", async () => {
  const terms = await (await render({}, `${BASE_PATH}/terms/`)).text();
  const support = await (await render({}, `${BASE_PATH}/support/`)).text();

  // On-site cancellation is named, and named BEFORE the receipt-email route.
  assert.match(terms, /Cancel anytime from the Billing section of your account page/);
  assert.ok(
    terms.indexOf("Billing section of your account page") <
      terms.indexOf("receipt email"),
    "terms must offer the on-site path before the receipt email",
  );
  assert.match(support, /Manage or cancel subscription<\/strong> under Billing/);

  // Email stays, as a fallback for someone locked out — never as the only way.
  assert.match(support, /Locked out of the account page\?/);
  assert.doesNotMatch(support, /Manage or\s+cancel from the subscription link in your RevenueCat receipt email\./);

  // Cancelling and deleting stay different things on the page that says so.
  assert.match(terms, /Cancelling stops the billing\. It does not delete anything/);
});

// llms.txt is crawled by Glama and PulseMCP, so a heading that contradicts the
// body is repeated by machines nobody controls. It said "None right now" while
// the same file already described the capacity gate — a summariser quoting the
// heading would report a service with no known limitations.
test("llms.txt does not claim it has no limitations while describing one", async () => {
  const body = await (await render({}, `${BASE_PATH}/llms.txt`)).text();

  assert.match(body, /## Known limitations/);
  assert.doesNotMatch(body, /## Known limitations\s+None right now/);
  // The live one, named in the section a reader is told to trust.
  assert.match(body, /refuses reads and clean-up as well as writes/);
  assert.match(body, /429/);
  // The resolved entry stays, dated, rather than being deleted.
  assert.match(body, /came down on 2026-08-23/);
});

// A policy page's date is not decoration: it is how someone establishes which
// version of the cancellation terms they agreed to. Both pages changed their
// billing instructions on 2026-08-29 while still displaying older dates.
// Terms changed again on 2026-09-25 (embedding processor → OpenRouter), so it
// carries that later date instead.
test("policy pages date themselves to their latest substantive change", async () => {
  for (const [path, date] of [["terms", /September 25, 2026/], ["support", /August 29, 2026/]]) {
    const html = await (await render({}, `${BASE_PATH}/${path}/`)).text();
    assert.match(html, date, `${path} must carry the date its wording last changed`);
  }
});

test("answers storage, pricing and visitor questions in both languages", async () => {
  const html = await (await render()).text();
  for (const text of ["฿1 per day per Capsule", "วันละ 1 บาทต่อใบ", "Pakkana", 'id="thai-guide"', "original photos", "/th?from=faq-online#my-capsules"]) {
    assert.ok(html.includes(text), text);
  }
});

test("Viibe explains who a Capsule helps and what online storage costs before setup", async () => {
  const html = await (await render()).text();
  assert.match(html, /href="https:\/\/viibe.to\/"/);
  assert.match(html, /href="#thai-guide"/);
  for (const prompt of ["Before you retire", "When you sell your business", "In the family kitchen", "ก่อนเกษียณ", "ขายกิจการ", "กวนจนได้ที่"]) {
    assert.ok(html.includes(prompt), prompt);
  }
  assert.doesNotMatch(html, /Extra time online|add time at|See extension options|เพิ่มเวลาออนไลน์|ต่ออายุแบบจ่ายครั้งเดียว/);
  for (const price of ["Online storage costs ฿1 per day per Capsule", "ฝากเราดูแลแคปซูลออนไลน์ วันละ 1 บาทต่อใบ", "storing one Capsule for 30 days costs ฿30", "ฝาก 1 ใบ 30 วัน จ่าย 30 บาท"]) {
    assert.ok(html.includes(price) && html.indexOf(price) < html.indexOf("Developer setup"));
  }
});
