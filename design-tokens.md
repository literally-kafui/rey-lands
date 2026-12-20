# Design tokens

## Colour

| Token | Value | Primary use |
| --- | --- | --- |
| `--ink` | `#0A110F` | Main dark surface and high contrast text |
| `--canopy` | `#0E3A32` | Forest green surfaces |
| `--laterite` | `#C4522C` | Primary action and light-surface accent |
| `--ember` | `#E8763A` | Warm mid-tone |
| `--harmattan` | `#F2B544` | Highlight, key numeral and badge |
| `--sunrise` | `#FFD98A` | Pale gold highlight and dark-surface accent |
| `--lagoon` | `#2FA39A` | Focus, verification and success |
| `--bone` | `#F5EEE1` | Warm light surface and dark-surface text |
| `--clay` | `#E6D6BF` | Sand surface |

## Gradients

- Golden Hour: `linear-gradient(135deg, #FFD98A 0%, #F2B544 28%, #E8763A 58%, #7A2E3B 100%)`
- Canopy Night: `radial-gradient(120% 100% at 20% 0%, #1B6B5A 0%, #0E3A32 38%, #0A110F 78%)`
- Earth Fade: `linear-gradient(180deg, #0A110F 0%, #1A1410 55%, #3A1D14 100%)`

## Type

- Display: Bricolage Grotesque, 600–800; fallback `sans-serif`.
- Editorial emphasis: Instrument Serif italic; fallback `Georgia, serif`.
- Body and controls: Hanken Grotesk, 400–700; fallback `sans-serif`.
- Prices and labels: DM Mono, 400–500; fallback `monospace`.

## Shape and spacing

- Main card radius: `24px`; compact controls: `5–10px`; pill controls: `999px`.
- Desktop page gutters: `8vw`; tablet: `6vw`; mobile: `21–23px`.
- Main section spacing: `72–120px` vertical, reduced to `72–83px` on mobile.
- Grid: three columns for property, service and editorial cards; single column on mobile.

## Motion

- Shared easing: `cubic-bezier(.22, 1, .36, 1)`.
- Reveal: `0.8s`, 20px upward movement, 65ms sibling stagger.
- Drawer: `0.48s` slide; backdrop fades in.
- Background contour artwork: 22s drift; glow: 15s drift; verification stamp: 14s rotation.
- Reduced motion removes continuous movement and reveal transforms.
