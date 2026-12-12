# Levelpath

When a lift closes, can someone who needs a step-free route still reach the workshop? Levelpath gives an event desk and its visitors the same answer, with a route map, numbered directions and a link that preserves the selected conditions.

[Open the planner](https://lyjlcbhtq.github.io/levelpath/) · [Try a lift outage](https://lyjlcbhtq.github.io/levelpath/?from=entry&to=stage&lift=closed) · [Watch the captioned demo](https://lyjlcbhtq.github.io/levelpath/submission/levelpath-demo.mp4)

![Levelpath shows the lift closure, the alternative through the north garden, its four directions, and the extra 49 metres.](submission/02-detour.png)

## Try the hall

1. The welcome desk to the workshop takes **66 metres** with the east lift open.
2. Turn on **East lift closed**. The step-free route through the garden measures **115 metres**. The planner shows the **49-metre detour** against the same preference with all paths open.
3. Close the garden ramp as well. The result reads **No matching route** and the step-free preference stays checked. A person who explicitly turns off that preference can see a **72-metre route** identified as including stairs.
4. Copy a route link to share endpoints, closures and stair preference, or print a sheet with the map, directions and closure status. On a phone the controls and directions come first. The map redraws vertically and keeps its labels readable.

## Run and test

Double-click `START.cmd` in Windows and open the address printed there, or serve this directory with `python -m http.server 8080 --bind 127.0.0.1`. All planner data and calculations stay in the browser. The local copy runs without internet access or third-party dependencies.

- Run `node --test route.test.mjs ui.test.mjs` for the route engine, text directions and print summary. The suite checks representative journeys and exhaustively tests all 512 combinations of endpoints, preference and closure states. An independent Floyd–Warshall implementation checks minimal distances.
- `python tools/verify.py` uses Python Playwright and an installed Edge browser to check actual controls, shared-link restoration, mobile layout and print behavior. Add `--record` with Playwright's FFmpeg recorder and the `imageio-ffmpeg` package to produce the captioned HD demo.

## What the model covers

`graph.mjs` defines eight stops and nine bidirectional paths. A path records its name, length, and whether it is level, a ramp, a lift or stairs. The router removes closed paths and, when requested, stair segments, then uses Dijkstra's algorithm to minimize total distance. Distances are specified independently from schematic drawing coordinates. A separate calculation with the same settings and all paths open measures the detour.

The venue is fictitious. The prototype does not receive live facilities updates or verify slope, doorway width, lift dimensions or personal mobility needs. Shared links reproduce the selected simulation state. A real installation would need verified measurements, a named venue operator, and a process for updating conditions.

## Attribution

Built during BUILD 4 ALL at the entrant's request. OpenAI Codex agents designed, implemented and tested the prototype, prepared the original schematic and sample data, recorded the demonstration, and drafted the project description. Data and graphics were created for this demonstration. The app uses browser-native controls, JavaScript, CSS and SVG.
