import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { BASE_PATH } from "../lib/base-path.ts";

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

test("the landing rooftop replaces the table art and keeps the Blocky atlas small", async () => {
  const html = await (await render()).text();
  assert.match(html, /class="rooftop" data-sky="dusk"/);
  assert.match(html, /class="digipet-track"/);
  assert.doesNotMatch(html, /lme-world-table|world-env/);
  const png = await readFile(new URL("../public/brand/blocky/digipet.png", import.meta.url));
  assert.ok(png.length < 16_384);
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [288, 336]);
  const keep = await (await render({}, BASE_PATH + "/keep/")).text();
  assert.doesNotMatch(keep, /class="rooftop"/);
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
      `property="og:image"[^>]+https://preview\\.example\\.test${BASE_PATH}/og-living-memory-devices-20261219\\.jpg`,
    ),
  );
  assert.match(
    html,
    new RegExp(
      `name="twitter:image"[^>]+https://preview\\.example\\.test${BASE_PATH}/og-living-memory-devices-20261219\\.jpg`,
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

test("both menus link directly to the Living Memory plugin", async () => {
  const html = await (await render()).text();
  const menus = [...html.matchAll(/<nav [^>]*aria-label="Site"[^>]*>([\s\S]*?)<\/nav>/g)];
  assert.equal(menus.length, 2);
  for (const [, menu] of menus) {
    assert.match(menu, /<details class="using"><summary>Using<\/summary>/);
    const links = [...menu.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)];
    assert.deepEqual(links.map(([,url,label]) => [new URL(url, "https://viibe.to").href.split("?")[0],label]), [
      ["https://viibe.to/living-memory/pricing/","Pricing"],
      ["https://living-memory.app/about","About"],
      ["https://chatgpt.com/plugins/plugin_asdk_app_6ac348e8c89c8191a081cab81baadeba","ChatGPT"],
      ["https://living-memory.app/desktop","Desktop App"],
      ["https://living-memory.app/","Launch Web App"],
    ]);
  }
  for (const [path, label] of [["/", "Remote Library"], ["/th", "แคปซูลออนไลน์ของฉัน"]]) {
    const href = "https://living-memory.app" + path + "?from=viibe-nav#my-capsules";
    assert.equal(html.split('href="' + href + '"').length - 1, 2);
    assert.equal(html.split(label).length - 1, 2);
  }
  assert.match(html, /<summary aria-label="Menu">/);
  assert.doesNotMatch(html, /https:\/\/living-memory\.app\/(th\/)?chatgpt/);
  assert.equal((html.match(/href="https:\/\/chatgpt\.com\/plugins\/plugin_asdk_app_6ac348e8c89c8191a081cab81baadeba"/g) ?? []).length, 8);
  assert.match(html, /Open in ChatGPT/);
  assert.match(html, /<title>Living Memory — Your Private Time Capsule Library<[/]title>/);
});

test("the landing page leaves technical tools and release publishing to Launcher", async () => {
  const html = await (await render()).text();
  const footer = html.match(/<footer[\s\S]*?<\/footer>/)[0];
  assert.equal((footer.match(/<a /g) || []).length, 6);
  assert.ok(footer.includes('href="https://viibe.to/"'));
  assert.ok(footer.includes('living-memory.app/whats-new?from=viibe-footer'));
  assert.ok(footer.includes(BASE_PATH + '/keep/'));
  assert.doesNotMatch(html, /Developer setup|Connect an MCP|origin-trial|lobby\/explore|npmjs|SKILL\.md|llms\.txt|class="ticker"|>Docs<|>Explore<|ons_[0-9a-f]+/);
  const archive = await (await render({}, BASE_PATH + '/whats-new/')).text();
  assert.match(archive, /August 2026 archive/);
  assert.ok(archive.includes('living-memory.app/whats-new?from=viibe-archive'));
});

test("transaction pages omit public navigation and preserve both sign-in callbacks", async () => {
  for (const route of ["oauth/login", "oauth/authorize", "keep"]) {
    const html = await (await render({}, BASE_PATH + "/" + route + "/")).text();
    assert.doesNotMatch(html, /class="ticker"|viibe-footer|viibe-nav|Continue with GitHub/);
    if (route === "oauth/authorize") continue;
    const source = await readFile(new URL("../app/" + route + "/page.tsx", import.meta.url), "utf8");
    assert.doesNotMatch(source, /github/i);
    assert.match(source, /oauth\.google\.discovery\.start/);
    assert.match(source, /magicLinks\.email\.discovery\.send/);
    assert.match(source, /discovery_oauth/);
  }
});

test("keeps browser storage and sharing guidance available without a sales pitch", async () => {
  const html = await (await render()).text();
  assert.match(html, /Anyone using the same browser profile/);
  assert.match(html, /การเข้าสู่ระบบไม่ได้อัปโหลด/);
  assert.match(html, /ใครก็ตามที่มีลิงก์/);
  assert.match(html, /Signing in does not upload them/);
  assert.match(html, /including later additions/);
  assert.ok(html.includes('href="https://living-memory.app/?from=viibe-library#my-capsules"'));
  assert.ok(html.includes('href="/living-memory/pricing/"'));
  assert.doesNotMatch(html, /[$]9.month|Buy this when/);
});

test("help separates Capsule storage from World billing", async () => {
  const html = await (await render({}, BASE_PATH + "/support/")).text();
  assert.match(html, /Known issues/);
  assert.match(html, /support@living-memory\.app/);
  assert.match(html, /฿1 per day per Capsule/);
  assert.match(html, /separate World subscription/);
  assert.ok(html.includes(BASE_PATH + "/keep/"));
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
  const targets = new Set(routes);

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
  assert.ok(landing.includes(BASE_PATH + "/support/"));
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
    assert.match(meta("og:image") ?? "", /\/og-living-memory-devices-20261219\.jpg$/, `og:image on ${page.path}`);
    assert.equal(meta("og:image:width"), "1536");
    assert.equal(meta("og:image:height"), "802");
    assert.match(meta("og:image:alt") ?? "", /Pixel art showing Living Memory/);
    assert.equal(html.match(/name="twitter:image" content="([^"]+)"/)?.[1], meta("og:image"));
    assert.equal(html.match(/name="twitter:image:alt" content="([^"]+)"/)?.[1], meta("og:image:alt"));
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
  for (const [path, date] of [["terms", /December 19, 2026/], ["privacy", /December 19, 2026/], ["support", /December 19, 2026/]]) {
    const html = await (await render({}, `${BASE_PATH}/${path}/`)).text();
    assert.match(html, date, `${path} must carry the date its wording last changed`);
  }
});

test("links to pricing in both languages without quoting fees or assuming intent", async () => {
  const html = await (await render()).text();
  assert.ok(html.includes('href="/living-memory/pricing/#thai-guide"'));
  for (const path of ["/th/desktop"]) {
    assert.ok(html.includes("https://living-memory.app" + path + "?from="), path);
  }
  assert.doesNotMatch(html, /When do I pay|฿|บาทต่อ|ก่อนเกษียณ|Before you retire|What would you like/);
});

test("offers localized entries and links even without a WebGL canvas", async () => {
  const html = await (await render()).text();
  for (const text of ['id="thai-guide"', 'href="#thai-guide"', 'id="thai-help"', "where the pipes run.", "ท่อน้ำในสวน", "Copy prompt", "คัดลอกข้อความ", 'href="#th-pipes"', 'id="th-pipes"', "original photos", "/th?from=viibe-library#my-capsules"]) {
    assert.ok(html.includes(text), text);
  }
  assert.doesNotMatch(html, /<canvas/);
  for (const corner of ["top-left", "banana-tree", "bottom-left", "bottom-right"]) {
    assert.equal(html.split('class="scenery ' + corner + '"').length - 1, 2);
    await readFile(new URL("../public/shop/" + corner + ".webp", import.meta.url));
  }
  for (const screen of ["desktop", "mobile"]) {
    await readFile(new URL("../public/shop/bg-" + screen + ".webp", import.meta.url));
  }
});

test("pricing separates current terms and the simulated future lifecycle", async () => {
  const html = await (await render({}, BASE_PATH + "/pricing/")).text();
  for (const phrase of ["Available today", "Interactive preview", "365 days", "ชุบชีวิต", "ไม่มีการเรียกเก็บเงินจริง"]) assert.ok(html.includes(phrase),phrase);
});

test("the pipe tutorial links directly to the matching pricing preview", async () => {
  const html = await (await render()).text();
  assert.doesNotMatch(html, /Free online Capsules|แคปซูลออนไลน์ฟรี/i);
  const links = [...html.matchAll(/<a class="pricing-preview" href="([^"]+)">([\s\S]*?)<\/a>/g)];
  assert.equal(links.length, 2);
  assert.equal(links[0][1], BASE_PATH + "/pricing/");
  assert.match(links[0][2], /Try the pricing preview/);
  assert.match(links[0][2], /Keep it active, extend its life, or revive it later\./);
  assert.equal(links[1][1], BASE_PATH + "/pricing/#thai-guide");
  assert.match(links[1][2], /แบบจำลอง.*ชุบชีวิต/);
});
