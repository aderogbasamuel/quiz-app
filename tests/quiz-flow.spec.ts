import { expect, test, type Page } from "@playwright/test"

const testQuiz = {
  id: "test-quiz",
  course: "Test course",
  createdAt: new Date().toISOString(),
  questions: [
    { question: "What is $2 + 2$?", options: ["3", "4", "5", "6"], answer: 1, explanation: "Two plus two equals four.", topic: "Arithmetic" },
    { question: "What is $3 + 3$?", options: ["5", "6", "7", "8"], answer: 1, explanation: "Three plus three equals six.", topic: "Addition" },
  ],
}

async function seed(page: Page) {
  await page.goto("/quiz")
  await page.evaluate((quiz) => {
    localStorage.setItem("quizme_user", JSON.stringify({ id: "test-user", name: "Test Student", email: "test@example.com" }))
    localStorage.setItem("quizme_quizzes", JSON.stringify([quiz]))
  }, testQuiz)
  await page.goto("/quiz")
  await page.reload()
}

async function startQuiz(page: Page) {
  await seed(page)
  await page.getByRole("button", { name: /Test course/ }).click()
  await expect(page.getByRole("heading", { name: /What is/ }).first()).toBeVisible()
}

test("start quiz, answer, finish, and see results", async ({ page }) => {
  await startQuiz(page)
  await page.keyboard.press("2")
  await page.keyboard.press("Enter")
  await expect(page.getByText("Nice!")).toBeVisible()
  await page.getByRole("button", { name: "Continue" }).click()

  await expect(page.getByRole("heading", { name: /What is/ }).first()).toBeVisible()
  await page.keyboard.press("2")
  await page.keyboard.press("Enter")
  await expect(page.getByText("Nice!")).toBeVisible()
  await page.getByRole("button", { name: "Continue" }).click()

  await expect(page.getByText("Session complete")).toBeVisible()
  await expect(page.getByText("2/2")).toBeVisible()
  await expect(page.getByText("Saved to Progress")).toBeVisible()
  await expect(page.getByRole("button", { name: "Review answers" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Retry missed questions" })).toHaveCount(0)
})

test("wrong answer shows the correct answer, and 50% still offers topics + retry missed", async ({ page }) => {
  await startQuiz(page)
  await page.keyboard.press("1")
  await page.keyboard.press("Enter")
  const sheet = page.getByRole("dialog", { name: "Wrong answer feedback" })
  await expect(sheet.getByText("Not quite")).toBeVisible()
  await expect(sheet.getByText("Correct answer:")).toBeVisible()
  // Only one explanation exists, so "Why?" would just repeat it.
  await expect(sheet.getByRole("button", { name: /Why\?/ })).toHaveCount(0)
  await page.getByRole("button", { name: "Continue" }).click()

  await page.keyboard.press("2")
  await page.keyboard.press("Enter")
  await page.getByRole("button", { name: "Continue" }).click()

  await expect(page.getByText("1/2")).toBeVisible()
  await expect(page.getByRole("heading", { name: "Topics to revise" })).toBeVisible()
  await expect(page.getByText("Arithmetic")).toBeVisible()

  await page.getByRole("button", { name: "Retry missed questions" }).click()
  await expect(page.getByText("1/1")).toBeVisible()
  // Only the missed question comes back: its topic is "Arithmetic".
  await expect(page.getByText("Arithmetic", { exact: true })).toBeVisible()
  await expect(page.getByRole("heading", { name: /What is/ }).first()).toBeVisible()
})

test("New quiz returns to setup from results", async ({ page }) => {
  await startQuiz(page)
  for (let i = 0; i < 2; i++) {
    await page.keyboard.press("2")
    await page.keyboard.press("Enter")
    await page.getByRole("button", { name: "Continue" }).click()
  }
  await page.getByRole("button", { name: "New quiz" }).click()
  await expect(page.getByRole("heading", { name: "Saved quizzes" })).toBeVisible()
})

test("Quit leaves the quiz and returns to setup", async ({ page }) => {
  await startQuiz(page)
  await page.getByRole("button", { name: "Close quiz" }).click()
  await page.getByRole("button", { name: "Quit" }).click()
  await expect(page.getByRole("button", { name: "Keep practising" })).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Close quiz" })).toHaveCount(0)
  await expect(page.getByRole("heading", { name: "Saved quizzes" })).toBeVisible()
})

test("Quit from a ?quiz= link also clears the URL", async ({ page }) => {
  await seed(page)
  await page.goto("/quiz?quiz=test-quiz")
  await expect(page.getByRole("button", { name: "Close quiz" })).toBeVisible()
  await page.getByRole("button", { name: "Close quiz" }).click()
  await page.getByRole("button", { name: "Quit" }).click()
  await expect(page.getByRole("heading", { name: "Saved quizzes" })).toBeVisible()
  await expect(page).toHaveURL(/\/quiz$/)
})

test("feedback sheet spans the full width on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await startQuiz(page)
  await page.keyboard.press("2")
  await page.keyboard.press("Enter")
  const box = await page.getByRole("dialog").boundingBox()
  expect(box?.x).toBe(0)
  expect(box?.width).toBe(1280)
})

test("dashboard has no hydration error and fits 360px", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 360, height: 740 })
  await seed(page)
  await page.goto("/dashboard")
  await expect(page.getByRole("heading", { name: "Welcome back, Test Student!" })).toBeVisible()
  expect(errors.filter((message) => /hydrat/i.test(message))).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})
