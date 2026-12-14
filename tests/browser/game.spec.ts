import { test, expect } from "@playwright/test";

test("od dokazila in osnutka do shranjenega zaključka",async({page})=>{
  await page.goto("/");
  await expect(page.getByRole("heading",{name:"Razširitev avtoceste"})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(()=>window.innerWidth));
  await page.getByRole("button",{name:"Začni prvi dan"}).click();
  await expect(page.getByRole("heading",{name:"Prvi dan na projektu"})).toBeVisible();
  await page.getByRole("button",{name:"Projektno dokazilo"}).click();
  await expect(page.getByText("SIMULIRANO DOKAZILO")).toBeVisible();
  await page.getByRole("button",{name:/Najprej povežem obseg pogodbe/}).click();
  await expect(page.getByRole("button",{name:/Najprej povežem obseg pogodbe/})).toHaveAttribute("aria-pressed","true");
  await page.reload();
  await expect(page.getByText("1 od 2 ukrepov pripravljenih")).toBeVisible();
  await page.getByRole("button",{name:/Kdo potrdi prehod/}).click();
  await page.getByRole("button",{name:/Javim predvideni termin/}).click();
  await page.getByRole("button",{name:"Preglej dnevni načrt"}).click();
  await page.getByRole("button",{name:"Zaključi dan"}).click();
  await expect(page.getByRole("heading",{name:"Zaključek dneva"})).toBeVisible();
  await expect(page.getByText("DOBRO UTEMELJEN UKREP")).toHaveCount(2);
  await page.reload();
  await expect(page.getByText("Igralni dan 2 · 0 od 2 ukrepov pripravljenih")).toBeVisible();
});

test("dve demonstracijski seji imata ločeno stanje in zaključek je enkraten",async({browser,baseURL})=>{
  const first=await browser.newContext({baseURL});
  const second=await browser.newContext({baseURL});
  try {
    const start=await (await first.request.get("/api/campaign")).json();
    expect(start.state.revision).toBe(0);
    const save=await first.request.post("/api/campaign",{data:{type:"draft",revision:0,id:"G27-1-1",value:"0"}});
    expect(save.status()).toBe(200);
    const isolated=await (await second.request.get("/api/campaign")).json();
    expect(isolated.state.draft).toEqual({});
    const stale=await first.request.post("/api/campaign",{data:{type:"draft",revision:0,id:"G27-1-2",value:"0"}});
    expect(stale.status()).toBe(409);
    expect((await first.request.post("/api/campaign",{data:{type:"draft",revision:1,id:"G27-1-2",value:"0"}})).status()).toBe(200);
    const request={type:"close",revision:2,receipt:"stable-test"};
    const responses=await Promise.all([first.request.post("/api/campaign",{data:request}),first.request.post("/api/campaign",{data:request})]);
    for (const response of responses) {
      expect(response.status()).toBe(200);
      expect((await response.json()).state.xp).toBe(50);
    }
    const exported=await (await first.request.get("/api/account")).json();
    expect(exported.campaigns[0].decisions).toHaveLength(2);
    expect((await first.request.delete("/api/account")).status()).toBe(200);
    const cleared=await (await first.request.get("/api/campaign")).json();
    expect(cleared.state.decisions).toEqual([]);
  } finally {await first.close();await second.close();}
});

test("glavni izvajalec odpre ponudbo, potrdi dogovor in vidi strošek",async({page})=>{
  const {dayTasks} = await import("../../lib/simulation");
  await page.goto("/");
  await expect(page.getByText("Glavni izvajalec",{exact:true})).toBeVisible();
  await page.locator(".contract-summary").click();
  await expect(page.getByRole("heading",{name:"Podizvajalci",exact:true})).toBeVisible();
  await expect(page.getByRole("heading",{name:"Odvodnjavanje"})).toBeVisible();
  await page.getByText("Poglej pogoje",{exact:true}).first().click();
  await expect(page.getByRole("heading",{name:"Primerjava ponudb za zaporo"})).toBeVisible();
  await expect(page.getByRole("heading",{name:"Podizvajalci",exact:true})).toBeVisible();
  const viewport=await page.evaluate(()=>({full:document.documentElement.scrollWidth,inner:window.innerWidth}));
  expect(viewport.full).toBeLessThanOrEqual(viewport.inner);
  let state=(await (await page.request.get("/api/campaign")).json()).state;
  while (dayTasks(state)[0].id!=="G27-5-1") {
    for (const task of dayTasks(state)) {
      const value=task.kind==="number"?String(task.answer):task.kind==="sequence"?"012":"0";
      const r=await page.request.post("/api/campaign",{data:{type:"draft",revision:state.revision,id:task.id,value}});
      expect(r.ok()).toBe(true);
      state=(await r.json()).state;
    }
    const closed=await page.request.post("/api/campaign",{data:{type:"close",revision:state.revision,receipt:`test-${state.day}`}});
    expect(closed.ok()).toBe(true);
    state=(await closed.json()).state;
  }
  await page.reload();
  await page.getByRole("button",{name:/Pogajanje o zapori/}).click();
  await page.getByRole("button",{name:/Razdeljeno naročilo/}).click();
  await page.getByRole("button",{name:"Naslednje opravilo"}).click();
  await page.getByRole("button",{name:/Potrjena rezerva/}).click();
  await page.getByRole("button",{name:"Zaključi dan"}).click();
  await expect(page.getByText("DOBRO UTEMELJEN UKREP")).toHaveCount(2);
  await page.getByRole("button",{name:"Poglej stanje podizvajalcev"}).first().click();
  await expect(page.getByText(/Naročeno 39[.\s]000/)).toBeVisible();
  await expect(page.getByText(/Rezerva 1[.\s]?200/)).toBeVisible();
});
