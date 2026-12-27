import { expect, open, test } from "./fixtures";

test("the front page tells the truth about an empty gallery and every link goes somewhere", async ({
  page,
}) => {
  await open(page);
  await expect(page).toHaveTitle("AI Art Gallery | Bookchaowalit");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "A gallery waiting for its first work",
  );
  await expect(page.getByText("No works on file yet")).toBeVisible();
  // No fake artwork: no image of a work, no filter chips.
  await expect(page.locator("figure, .ag-card, img")).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Collection view" })).toHaveCount(0);

  await expect(page.getByRole("link", { name: "See finished projects" })).toHaveAttribute(
    "href",
    "https://bookchaowalit.com/",
  );
  await expect(page.getByRole("link", { name: "Follow the source" })).toHaveAttribute(
    "href",
    /^https:\/\/github\.com\/bookchaowalit-ai\/ai-art-gallery-web$/,
  );
  const nav = page.getByRole("navigation", { name: "Site" });
  await expect(nav.getByRole("link", { name: "Source" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Bookchaowalit" })).toHaveAttribute(
    "href",
    "https://bookchaowalit.com/",
  );
  for (const name of ["More projects", "Source", "Privacy", "Status"])
    await expect(page.getByRole("contentinfo").getByRole("link", { name })).toHaveAttribute(
      "href",
      /^https:\/\//,
    );
  await expect(page.getByRole("heading", { name: "How a work gets on the wall" })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Provenance checked" })).toBeVisible();
});

test("the keyboard reaches the content: skip link, then the first action", async ({ page }) => {
  await open(page);
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "See finished projects" })).toBeFocused();
});

test("the MCP tool reports the same empty collection, and refuses bad calls readably", async ({
  request,
}) => {
  const rpc = (data: unknown) => request.post("/api/mcp", { data });
  const call = async (args?: unknown) =>
    (
      await (
        await rpc({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/call",
          params: { name: "list_works", arguments: args },
        })
      ).json()
    ).result;

  const tools = await (await rpc({ jsonrpc: "2.0", id: 1, method: "tools/list" })).json();
  expect(tools.result.tools.map((t: { name: string }) => t.name)).toEqual(["list_works"]);
  const all = await call({});
  expect(JSON.parse(all.content[0].text)).toEqual({ view: "all", count: 0, works: [] });
  const archive = await call({ view: "archive" });
  expect(JSON.parse(archive.content[0].text).count).toBe(0);
  const bad = await call({ view: "nope" });
  expect(bad.isError).toBe(true);
  expect(bad.content[0].text).toContain('Unknown view "nope"');
  const wrongType = await call({ view: 5 });
  expect(wrongType.isError).toBe(true);

  const unknown = await (
    await rpc({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "x" } })
  ).json();
  expect(unknown.error.message).toContain("Unknown tool");
  expect((await rpc({ jsonrpc: "2.0", id: 3, method: "nope" })).status()).toBe(200);
  expect((await rpc({ jsonrpc: "2.0", method: "notifications/initialized" })).status()).toBe(202);
  const broken = await request.post("/api/mcp", {
    data: Buffer.from("{oops"),
    headers: { "content-type": "application/json" },
  });
  expect(broken.status()).toBe(400);
  expect((await broken.json()).error.message).toContain("valid JSON");
});

// This test visits a missing page on purpose, so that page's own 404 is expected.
test.describe("missing page", () => {
  test.use({ outage: true });
  test("a wrong address lands on a 404 page with a way back that works", async ({ page }) => {
    const response = await page.goto("/rooms/impressionists");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "This room is not in the gallery",
    );
    await page.getByRole("link", { name: "Back to the gallery" }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("gallery waiting");
  });
});

test("crawler files, the old portfolio link and security headers", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /api/");
  // GPTBot's own group (rules are separated by a blank line) refuses the whole site and allows nothing.
  const group = robots.split(/\n\s*\n/).find((rules) => /^User-Agent: GPTBot$/im.test(rules));
  expect(group).toBeDefined();
  expect(group!.split("\n").filter((line) => /^(Allow|Disallow):/i.test(line))).toEqual([
    "Disallow: /",
  ]);
  expect(robots).toContain("Sitemap: https://ai-art-gallery.bookchaowalit.com/sitemap.xml");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("<loc>https://ai-art-gallery.bookchaowalit.com</loc>");

  const moved = await request.get("/more-projects", { maxRedirects: 0 });
  expect(moved.status()).toBe(308);
  expect(moved.headers().location).toBe("https://bookchaowalit.com/");

  const home = await request.get("/");
  expect(home.headers()).toMatchObject({
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
  });
  expect(home.headers()["content-security-policy"]).toBe(
    "frame-ancestors 'self' https://bookchaowalit.com https://*.bookchaowalit.com",
  );
});
