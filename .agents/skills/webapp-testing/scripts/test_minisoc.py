"""
MiniSOC Frontend Browser Test
Launches the dashboard, captures screenshots, and validates key UI sections.
"""

from playwright.sync_api import sync_playwright
import time, os

SCREENSHOTS_DIR = r"c:\MiniSOC\.agents\skills\webapp-testing\screenshots"
os.makedirs(SCREENSHOTS_DIR, exist_ok=True)

def save(page, name):
    path = os.path.join(SCREENSHOTS_DIR, name)
    page.screenshot(path=path, full_page=True)
    print(f"  📸 Screenshot saved → {name}")
    return path

def run_tests():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False, slow_mo=300)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()

        # ── Capture console errors ──────────────────────────────────────────
        errors = []
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        page.on("pageerror", lambda err: errors.append(str(err)))

        print("\n🚀 Navigating to MiniSOC dashboard …")
        page.goto("http://localhost:5173", wait_until="domcontentloaded")
        page.wait_for_load_state("networkidle", timeout=30_000)
        time.sleep(1)

        save(page, "01_home.png")
        title = page.title()
        print(f"  ✅ Page title: {title}")

        # ── Locate and click nav links ──────────────────────────────────────
        nav_links = page.locator("nav a, aside a, [role=navigation] a").all()
        print(f"\n🔗 Found {len(nav_links)} nav link(s)")
        for i, link in enumerate(nav_links[:6]):
            text = link.inner_text().strip()
            href = link.get_attribute("href") or ""
            print(f"  [{i+1}] {text!r}  →  {href}")

        # Click each nav link and screenshot ──────────────────────────────
        for i, link in enumerate(page.locator("nav a, aside a, [role=navigation] a").all()[:6]):
            try:
                link_text = link.inner_text().strip()
                link.click()
                page.wait_for_load_state("networkidle", timeout=8_000)
                time.sleep(0.5)
                safe_name = "".join(c if c.isalnum() else "_" for c in link_text)
                save(page, f"0{i+2}_{safe_name}.png")
                print(f"  ✅ Clicked '{link_text}'")
            except Exception as e:
                print(f"  ⚠️  Could not click link {i+1}: {e}")

        # ── Final summary ───────────────────────────────────────────────────
        print("\n" + "─" * 60)
        print(f"  Screenshots saved to: {SCREENSHOTS_DIR}")
        if errors:
            print(f"\n  ⚠️  Console errors ({len(errors)}):")
            for err in errors:
                print(f"     • {err}")
        else:
            print("  ✅ No console errors detected")
        print("─" * 60)

        input("\n  🧪 Browser open — press Enter to close …\n")
        browser.close()

if __name__ == "__main__":
    run_tests()
