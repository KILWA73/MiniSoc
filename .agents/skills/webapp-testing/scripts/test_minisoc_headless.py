"""
MiniSOC Headless Browser Test - Playwright
Tests login + all dashboard pages and saves screenshots.
"""
import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
import os
import time
from playwright.sync_api import sync_playwright

SHOTS = r"c:\MiniSOC\.agents\skills\webapp-testing\screenshots"
os.makedirs(SHOTS, exist_ok=True)
BASE = "http://localhost:5173"

def shot(page, name):
    path = os.path.join(SHOTS, name)
    page.screenshot(path=path, full_page=True)
    print(f"  [shot]  {name}")

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()

        errors = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))

        # ── 1. Login page ──────────────────────────────────────────────────
        print("\n=== 1. Login Page ===")
        page.goto(BASE + "/login", wait_until="networkidle")
        shot(page, "01_login.png")
        print("  Title:", page.title())
        print("  URL  :", page.url)

        inputs = page.locator("input").all()
        print(f"  Inputs: {len(inputs)}")
        for i, inp in enumerate(inputs):
            t = inp.get_attribute("type") or "text"
            ph = inp.get_attribute("placeholder") or ""
            print(f"    [{i}] type={t!r}  placeholder={ph!r}")

        # ── 2. Attempt login ───────────────────────────────────────────────
        print("\n=== 2. Login Attempt ===")
        try:
            email_sel = (
                "input[type=email], input[name=email], "
                "input[name=username], input[placeholder*='email' i], "
                "input[placeholder*='user' i]"
            )
            page.locator(email_sel).first.fill("admin@minisoc.local")
            print("  Filled email: admin@minisoc.local")

            page.locator("input[type=password]").first.fill("admin123")
            print("  Filled password: admin123")

            submit_sel = (
                "button[type=submit], button:has-text('Log'), "
                "button:has-text('Sign'), button:has-text('Enter')"
            )
            page.locator(submit_sel).first.click()
            page.wait_for_load_state("networkidle", timeout=12000)
            time.sleep(1)
            shot(page, "02_after_login.png")
            print("  Post-login URL  :", page.url)
            print("  Post-login Title:", page.title())
        except Exception as exc:
            print(f"  Login error: {exc}")
            shot(page, "02_login_error.png")

        # ── 3. Nav links ───────────────────────────────────────────────────
        print("\n=== 3. Nav Links ===")
        nav_links = page.locator(
            "nav a, aside a, [role=navigation] a, [class*=sidebar] a, [class*=nav] a"
        ).all()
        print(f"  Found {len(nav_links)} nav link(s)")
        for i, a in enumerate(nav_links[:12]):
            txt = a.inner_text().strip()
            href = a.get_attribute("href") or ""
            print(f"    [{i}] {txt!r} → {href}")

        # ── 4. Visit core pages ────────────────────────────────────────────
        print("\n=== 4. Page Tour ===")
        pages = ["/dashboard", "/alerts", "/incidents", "/analytics", "/settings", "/admin"]
        for path in pages:
            try:
                page.goto(BASE + path, wait_until="networkidle", timeout=12000)
                time.sleep(0.6)
                safe = path.strip("/") or "root"
                shot(page, f"03_{safe}.png")
                h1 = ""
                if page.locator("h1").count() > 0:
                    h1 = page.locator("h1").first.inner_text().strip()
                print(f"  {path:20s} → url={page.url!r:50s} h1={h1!r}")
            except Exception as exc:
                print(f"  {path:20s} → ERROR: {exc}")

        # ── 5. Alerts table interaction ────────────────────────────────────
        print("\n=== 5. Alerts Page Interaction ===")
        try:
            page.goto(BASE + "/alerts", wait_until="networkidle", timeout=12000)
            time.sleep(1)
            rows = page.locator("table tbody tr, [class*=alert-row], [class*=row]").all()
            print(f"  Found {len(rows)} table row(s)")
            if rows:
                rows[0].click()
                time.sleep(0.7)
                shot(page, "04_alert_detail.png")
                print("  Clicked first row — screenshot saved")
        except Exception as exc:
            print(f"  Alerts interaction error: {exc}")

        # ── 6. Console errors summary ──────────────────────────────────────
        print("\n=== 6. Console Errors ===")
        if errors:
            for e in errors[:15]:
                print(f"  [ERR]  {e[:140]}")
        else:
            print("  [OK] No console errors")

        print(f"\n[DONE] Screenshots -> {SHOTS}\n")
        browser.close()

if __name__ == "__main__":
    main()
