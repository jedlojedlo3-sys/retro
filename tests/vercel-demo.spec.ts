import { test, expect } from "@playwright/test";

test("Vercelov predogled odigra in ohrani dan v brskalniku",async({page})=>{
  await page.goto("/");
  await expect(page.getByText("Predogled · shranjeno v brskalniku",{exact:false})).toBeAttached();
  await page.getByRole("button",{name:"Začni prvi dan"}).click();
  await page.getByRole("button",{name:/Najprej povežem obseg pogodbe/}).click();
  await page.getByRole("button",{name:"Naslednje opravilo"}).click();
  await page.getByRole("button",{name:/Javim predvideni termin/}).click();
  await page.getByRole("button",{name:"Zaključi dan"}).click();
  await expect(page.getByText("DOBRO UTEMELJEN UKREP")).toHaveCount(2);
  await page.reload();
  await expect(page.getByText("Igralni dan 2 · 0 od 2 ukrepov pripravljenih")).toBeVisible();
  await page.getByRole("button",{name:"Moj profil"}).click();
  const download=page.waitForEvent("download");
  await page.getByRole("button",{name:"Izvozi napredek"}).click();
  expect((await download).suggestedFilename()).toBe("G-27-napredek.json");
  await page.getByRole("button",{name:"Izbriši podatke"}).click();
  await page.getByRole("button",{name:"Potrdi",exact:true}).click();
  await expect(page.getByRole("button",{name:"Začni prvi dan"})).toBeVisible();
});
