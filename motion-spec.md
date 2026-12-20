# Motion spec

| Motion | Trigger | Timing / easing | Reduced-motion behavior |
| --- | --- | --- | --- |
| Hero terrain contour drift | Scene enters viewport | Three.js shader time uniform, continuous low-power render | Static CSS contour artwork |
| Hero light glow | Page load, ambient | 15s alternate, smooth CSS ease | Static glow |
| Section content reveal | GSAP ScrollTrigger at 86% viewport | 0.85s `power3.out`; 65ms sibling stagger; 26px rise | Content is visible immediately |
| Property/service card tilt | Fine pointer moves over card | Up to 2°; follows pointer | Disabled |
| Verification seal text | Page load, ambient | 14s linear rotation | Static seal |
| Journey checkpoint highlight and path | Step crosses viewport center; list progress scrubbed across section | SVG-like CSS path progress scrubbed by GSAP; checkpoint switches on enter | Static timeline and current checkpoint content |
| Booking drawer | User opens or closes it | 0.48s slide, `cubic-bezier(.22,1,.36,1)`; backdrop 0.3s | Immediate open/close |
| Payment estimate | Slider or select changes | Values update immediately; donut redraws | Same immediate update |
| Toast | User action | 0.25s fade and 20px rise; closes after 2.5s | Immediate state change |

## Performance and accessibility

- Three.js initializes after the scene approaches the viewport. It caps pixel ratio at 1.5, uses procedural geometry and tears down the render loop when the scene leaves the React component lifecycle.
- Reduced-motion and lower-power devices use CSS artwork in place of WebGL.
- No scroll smoothing is applied; native scrolling remains available to keyboard and assistive-technology users.
- Focus rings use the lagoon token. The drawer has dialog semantics, Escape to close, focus restoration and a simple focus loop.
- The hero and cards do not require motion or hover to reveal their content. Mobile layouts remove card tilt and keep the controls visible.
- Calendar slot and payment choices use real buttons with visible selected states and accessible group labels.
