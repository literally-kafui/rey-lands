# Motion spec

| Motion | Trigger | Timing / easing | Reduced-motion behavior |
| --- | --- | --- | --- |
| Hero terrain contour drift | Page load, ambient | 22s alternate, smooth CSS ease | Static contour artwork |
| Hero light glow | Page load, ambient | 15s alternate, smooth CSS ease | Static glow |
| Section content reveal | First intersection at 12% | 0.8s `cubic-bezier(.22,1,.36,1)`; 65ms sibling stagger; 20px rise | Content is visible immediately |
| Property/service card tilt | Fine pointer moves over card | Up to 2°; follows pointer | Disabled |
| Verification seal text | Page load, ambient | 14s linear rotation | Static seal |
| Journey checkpoint highlight | Step intersects viewport center band | Immediate state change | Same state change, no animation requirement |
| Booking drawer | User opens or closes it | 0.48s slide, `cubic-bezier(.22,1,.36,1)`; backdrop 0.3s | Immediate open/close |
| Payment estimate | Slider or select changes | Values update immediately; donut redraws | Same immediate update |
| Toast | User action | 0.25s fade and 20px rise; closes after 2.5s | Immediate state change |

## Performance and accessibility

- The first prototype uses CSS contour artwork rather than a WebGL scene, so there is no render loop, GPU asset or off-screen WebGL work to pause.
- No scroll smoothing is applied; native scrolling remains available to keyboard and assistive-technology users.
- Focus rings use the lagoon token. The drawer has dialog semantics, Escape to close, focus restoration and a simple focus loop.
- The hero and cards do not require motion or hover to reveal their content. Mobile layouts remove card tilt and keep the controls visible.
- Calendar slot and payment choices use real buttons with visible selected states and accessible group labels.
