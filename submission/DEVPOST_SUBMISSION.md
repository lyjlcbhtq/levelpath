# Levelpath

**Tagline**  
When a lift closes, find the remaining step-free route, see the cost of the detour, and share exactly what changed.

## Inspiration

An event visitor can follow a sign all the way to a lift before finding out that it is closed. An organizer can remember a second entrance but still have trouble explaining whether it reaches the same room without steps. We wanted the visitor and the person at the welcome desk to see the same route and understand what happens when a second path closes.

## What it does

Levelpath is a working event wayfinding prototype for a fictional assembly hall. Choose any of eight stops as your start and destination and select whether you need a step-free route. The planner returns the distance, a highlighted schematic and numbered text directions. A sharable link records the exact choices. A print view keeps the route and current closure information together.

The welcome desk to the workshop is a 66-metre journey using the east lift. Closing the lift replaces it with a 115-metre garden route and shows the extra 49 metres. Closing the ramp too leaves no matching step-free route. The planner preserves the visitor's setting and points them to venue staff. Someone who can use stairs can choose that separately and see the 72-metre alternative.

## How we built it

The venue is a weighted graph of eight stops and nine bidirectional paths. We filter out closed paths and, when selected, stair edges, then use Dijkstra's algorithm to compute the shortest remaining route. The detour compares against the same trip with the same access preference and all paths open. Browser-native controls drive both SVG and text directions. The mobile map gets its own vertical layout so its labels remain readable at phone width.

## Challenges and what we learned

The hardest decision was how to handle the second closure. A route containing stairs is shorter than no journey at all, but returning it automatically would override what the visitor asked for. Testing that case shaped the explicit no-route state and stair warning. We used an independent all-pairs algorithm to verify every distance across 512 settings, then tested sharing, mobile controls and printing in a real browser.

## What's next

The next step is to work with an event organizer to survey a real venue and establish who verifies and updates closures. Path width, slope, door operation and user testing with people with different mobility needs would be needed before real-world deployment.

## Credits and AI disclosure

The entrant commissioned this project for BUILD 4 ALL. OpenAI Codex agents designed and implemented the original prototype, tested it, produced the schematic and fictional data, recorded the demo and drafted this description. Route computation is deterministic and local. The prototype has no live closure feed, and no real venue or user study is represented.

**Built with**  
JavaScript, HTML, CSS, SVG, Dijkstra's algorithm, GitHub Pages, Node.js, Python Playwright.

**Live site** https://lyjlcbhtq.github.io/levelpath/  
**Code** https://github.com/lyjlcbhtq/levelpath  
**Demo** https://lyjlcbhtq.github.io/levelpath/submission/levelpath-demo.mp4
