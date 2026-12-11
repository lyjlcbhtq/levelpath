"""Run the real planner in an isolated Edge profile and optionally record an English demo."""
import argparse
import functools
import os
import subprocess
import tempfile
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "submission"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def check(browser,url):
    context=browser.new_context(viewport={"width":1440,"height":900},permissions=["clipboard-read","clipboard-write"])
    page=context.new_page()
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("console",lambda m: errors.append(m.text) if m.type=="error" else None)
    page.goto(url)
    expect(page.locator("#distance")).to_have_text("66 m route")
    expect(page.locator("#directions li")).to_have_count(3)
    page.screenshot(path=OUT/"01-route.png",full_page=True)
    page.locator("#lift").check()
    expect(page.locator("#distance")).to_have_text("115 m route")
    expect(page.locator("#detour")).to_contain_text("Detour adds 49 m")
    page.screenshot(path=OUT/"02-detour.png",full_page=True)
    page.locator("#share").click()
    link=page.evaluate("navigator.clipboard.readText()")
    restored=context.new_page()
    restored.goto(link)
    expect(restored.locator("#lift")).to_be_checked()
    expect(restored.locator("#distance")).to_have_text("115 m route")
    restored.close()
    page.locator("#ramp").check()
    expect(page.locator("#distance")).to_have_text("No matching route")
    expect(page.locator("#stepFree")).to_be_checked()
    expect(page.locator("#directions li")).to_have_count(0)
    page.screenshot(path=OUT/"03-closures.png",full_page=True)
    page.locator("#stepFree").uncheck()
    expect(page.locator("#distance")).to_have_text("72 m route")
    expect(page.locator("#status")).to_contain_text("Includes stairs")
    page.locator("#from").select_option("stage")
    expect(page.locator("#distance")).to_have_text("Already at destination")
    page.goto(url+"?from=__proto__&to=nope")
    expect(page.locator("#distance")).to_have_text("66 m route")
    page.emulate_media(media="print")
    expect(page.locator("#print")).to_be_hidden()
    expect(page.locator("#directions")).to_be_visible()
    page.emulate_media(media="screen")
    page.set_viewport_size({"width":390,"height":844})
    page.locator("#lift").check()
    expect(page.locator("#map")).to_have_attribute("viewBox","0 0 340 415")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.locator(".plan").bounding_box()["y"]<page.locator(".mapcard").bounding_box()["y"]
    page.screenshot(path=OUT/"04-mobile.png",full_page=True)
    for name in ("#lift","#ramp","#stepFree"):
        assert page.locator(name).evaluate("el=>el.closest('label').getBoundingClientRect().height")>=44
    assert not errors,errors
    context.close()
    print("PASS Edge: baseline, two outages, stairs, restoration from copied link, same-stop, invalid query, print, mobile layout/touch targets, zero console/page errors.")


def record(browser,url,scratch):
    import imageio_ffmpeg
    context=browser.new_context(viewport={"width":1440,"height":900},record_video_dir=scratch,record_video_size={"width":1440,"height":900},permissions=["clipboard-write","clipboard-read"])
    page=context.new_page()
    page.goto(url)
    expect(page.locator("#distance")).to_have_text("66 m route")
    page.add_style_tag(content="#subtitles{position:fixed;bottom:0;left:0;right:0;z-index:800;background:#132f2a;color:#fff9ed;text-align:center;padding:14px 35px;font:600 23px/1.35 Segoe UI,Arial;border-top:3px solid #c4e59b;pointer-events:none}")
    def add_captions():
        page.evaluate("() => {const el=document.createElement('div');el.id='subtitles';document.body.append(el)}")
    add_captions()
    transcript=[]
    start=time.monotonic()
    def shot(line,seconds=6.3):
        page.locator("#subtitles").evaluate("(el,text)=>el.textContent=text",line)
        transcript.append((time.monotonic()-start,line))
        page.wait_for_timeout(int(seconds*1000))
    shot("A lift outage changes who can reach a workshop. Levelpath lets an event desk test that in seconds.")
    shot("The sample hall is open. The 66-metre step-free route uses the east lift.")
    page.locator("#lift").check()
    shot("Close the lift. The route moves through the north garden and its ramp.")
    shot("The detour adds 49 metres. Each segment has a name and distance for people using text directions.")
    page.locator("#share").click()
    shot("The route link includes both endpoints, the step-free preference and the current closures.")
    page.locator("#ramp").check()
    shot("Close the ramp as well. There is no matching route. The step-free setting stays on.")
    page.locator("#stepFree").uncheck()
    shot("Someone who can use steps may choose them explicitly. Their 72-metre route is labeled as including stairs.")
    page.locator("#stepFree").check()
    page.locator("#lift").uncheck()
    page.locator("#ramp").uncheck()
    shot("Reopen the hall and the original route returns. This venue is illustrative. Always check real conditions with staff.",6)
    video=page.video
    context.close()
    target=OUT/"levelpath-demo.mp4"
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),"-hide_banner","-loglevel","error","-y","-i",str(video.path()),"-c:v","libx264","-crf","21","-preset","fast","-pix_fmt","yuv420p","-movflags","+faststart",str(target)],check=True)
    (OUT/"DEMO_SCRIPT.md").write_text("# Levelpath demo captions\n\n"+"\n\n".join(f"**00:{int(t):02d}**  {line}" for t,line in transcript)+"\n",encoding="utf-8")
    print("Recorded",target.name,target.stat().st_size,"bytes")


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--record",action="store_true")
    args=parser.parse_args()
    if args.record and os.name=="nt":
        installed=Path(os.environ["LOCALAPPDATA"])/"ms-playwright"
        current=Path(os.environ.get("PLAYWRIGHT_BROWSERS_PATH","."))
        if not any(current.glob("ffmpeg-*/ffmpeg*")) and any(installed.glob("ffmpeg-*/ffmpeg*")):
            os.environ["PLAYWRIGHT_BROWSERS_PATH"]=str(installed)
    server=ThreadingHTTPServer(("127.0.0.1",0),functools.partial(QuietHandler,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with tempfile.TemporaryDirectory() as scratch, sync_playwright() as pw:
            browser=pw.chromium.launch(channel="msedge",headless=True)
            url=f"http://127.0.0.1:{server.server_port}/"
            check(browser,url)
            if args.record:record(browser,url,scratch)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()

if __name__=="__main__":
    main()
