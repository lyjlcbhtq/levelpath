# Verification · 11 December 2026

## Routing

Eight Node tests passed. For all 8 origins × 8 destinations × 2 stair settings × 4 closure configurations, the route distance was symmetric and matched an independent Floyd–Warshall computation (including unreachable pairs). Each returned path respected the closures and step-free requirement.

| Welcome desk to workshop | Distance |
| --- | --- |
| Lift and ramp open, step-free | 66 m |
| Lift closed, ramp open, step-free | 115 m |
| Ramp closed, lift open, step-free | 66 m |
| Lift and ramp closed, step-free | No matching route |
| Lift and ramp closed, stairs allowed | 72 m |

## Real browser

Python Playwright operated an isolated Edge session at 1440 × 900 and 390 × 844. Checks covered opening the default route, toggling each closure and the stair setting, reading the detour cost, copying the link to the actual clipboard and restoring it in a second tab. The suite also checked identical endpoints, invalid URL values, print visibility, mobile content order, 44-pixel closure controls and horizontal overflow. No page exceptions or console errors occurred.

The gallery records the initial path, a working alternative, an unreachable step-free journey and the mobile planner. The MP4 is a real browser recording with burned-in English captions.
