import os
from playwright.sync_api import sync_playwright

url = os.getenv("PANEL_URL", "http://127.0.0.1:8361/")


def check_site(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 850}, locale="pt-BR", color_scheme="light")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("dialog", lambda dialog: dialog.accept())
    page.set_default_timeout(6000)

    def click(action):
        page.locator(f'[data-act="{action}"]').first.click()

    def add(group, values):
        click(f"tab:{group}")
        click(f"new:{group}")
        for key, value in values.items():
            page.fill(f"[name=f{key}]", value)
        page.click("form button.gold")

    def check_width():
        assert page.evaluate("document.documentElement.scrollWidth") == width

    page.goto(url)
    assert "Sua loja" in page.inner_text("h1")
    check_width()
    page.click('button[lang="en"]')
    assert "Run your" in page.inner_text("h1")
    page.click('button[lang="pt-BR"]')
    assert page.evaluate("document.querySelector('video').textTracks[1].mode") == "showing"
    page.click("#theme")
    page.click("#try-demo")
    page.wait_for_selector(".grid")
    assert "Visão geral" in page.inner_text("main")
    assert page.evaluate("document.documentElement.dataset.theme") == "dark"
    add(3, {0: "Bebidas"})
    add(4, {0: "Água", 3: "3,50", 4: "10", 5: "4"})
    add(8, {1: "2"})
    assert "Pendente" in page.inner_text("main")
    page.click('button[lang="en"]')
    page.wait_for_selector('button[data-act^="pay"]')
    assert "Pending" in page.inner_text("main")
    page.click('button[data-act^="pay"]')
    click("tab:0")
    assert "7.00" in page.inner_text("main")
    add(8, {1: "99"})
    assert "Insufficient stock" in page.inner_text("form p")
    click("close")
    click("tab:5")
    assert "8 units" in page.inner_text("main")
    page.click("#theme")
    page.click('button[lang="pt-BR"]')
    page.wait_for_selector('nav .active')
    assert "8 un." in page.inner_text("main")
    click("tab:11")
    assert "Pago" in page.inner_text("main")
    for index in range(12):
        click(f"tab:{index}")
        check_width()
    click("account")
    check_width()
    page.reload()
    page.wait_for_selector(".grid")
    assert "7,00" in page.inner_text("main")
    assert page.evaluate("document.documentElement.dataset.theme") == "light"
    assert not errors, errors
    page.close()
    print(width, "OK")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width in [1280, 768, 375, 320]:
        check_site(browser, width)
    browser.close()
