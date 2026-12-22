# Progress

Source: Figma file `SpecSure – Design System`. Every component is compared with Figma automatically (size, position, colors, text, radius) in light and dark themes.

To open the catalogue: `npm install`, then `npm run storybook`, then http://localhost:6006.

## Done

| Group | Components |
| --- | --- |
| Foundations | Tokens, text styles, shadows, Icons, Logo, Mascot |
| Buttons | Button, Icon button |
| Form controls | Input, Checkbox, Radio, Toggle, Dropdown, Date picker, Segment buttons |
| Content | Badge, Avatar, Tooltip, Info icon, Tabs, Accordion, Breadcrumbs, Info line, Empty state, Stepper, Table, Scroll |
| Messages | Alert, Toast, Modal, Confirmation, Drawer |
| Custom: layout | Page, Sidebar, Nav item, Usage card, Header, Page heading, Auth page, Divider, Code input, Connected account |
| Custom: cards | Card, KPI card, Stat card, Communication, Object row, Material row, Material card, Dot patterns, Square pattern |
| Custom: work | Segmented progress, Next step, History, Requirement card, Task group header, Task row, Notification row |
| Custom: files | Dropzone, File row, Document preview, AI activity row, Spinner |
| Custom: chat | Ask AI, Suggestions, Message, Composer, History item, Chat panel |
| Custom: table | Table toolbar, Applied filters |

## Partly done

| Item | What is missing |
| --- | --- |
| Page, Header, Sidebar | No phone version, because Figma has only the 1440 px screen |
| Auth page | The `noise/subtle` grain on the dark tile is not carried over |

## Not carried over

| Item | Reason |
| --- | --- |
| Cursors and the State frame | Drawings for documentation, not interface components |

## Added in code, not drawn in Figma

- Focus for Breadcrumbs, Dropzone, chat suggestions and clickable cards, in the `ring/focus` style.
- Error state for Checkbox and Radio, from the same red tokens as Input.
- Auth page hides the dark tile below 1200 px.
- Rows with buttons move the buttons to a new line on narrow screens.

## Where the drawing and the code differ

- Segment buttons, Accordion, Table toolbar and Chat panel: some icons in Figma keep an old `icon/primary` color. The code uses the component token, except Accordion and Table actions, which follow the drawing.
- Requirement card: the description asks for a struck-through name in the Done state, the drawing does not show it. The code follows the description.
- Dropzone: the browser draws its own dash length, Figma has 6 and 4 px.
- Requirement card check: the 1.5 px border looks like 1 px on ordinary screens and 1.5 px on high density screens.
