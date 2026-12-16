import type { Page, TestInfo } from "@playwright/test";
import { basename } from "node:path";

export async function captureScreenshot(
  page: Page, testInfo: TestInfo, options: Parameters<Page["screenshot"]>[0] & { path: string },
): Promise<void> {
  await page.screenshot(options);
  await testInfo.attach(basename(options.path), { path: options.path, contentType: "image/png" });
}
