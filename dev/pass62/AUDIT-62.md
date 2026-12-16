# Pass 62: every tab on a phone

WebKit, 420×912 (iPhone Air size) and 375×667 (smallest supported), installed-app mode. Small = targets under the size a thumb needs; traps = boxes that swallow scrolling. Measured by `pw/audit62.mjs`; screenshots of all 70 tabs looked at with `pw/shots62.mjs`.

| Tab | Screens before → after | Small targets | Traps | 375 px: wider than screen | Found and changed |
|---|---|---|---|---|---|
| spline | 1.5 → 1.5 | 0 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| lab | 3.5 → 3.1 | 2 → 0 | 0 → 0 | no | empty pill drawn as a dot → hidden |
| relay | 3.9 → 3.7 | 13 → 0 | 0 → 0 | no | field icons on their own line → inline with the label |
| ops | 14.1 → 13.5 | 45 → 7 | 0 → 0 | no | model pickers had no frame → framed |
| library | 37.1 → 6.7 | 100 → 16 | 3 → 0 | no | 81 skill cards and 3 nested scroll boxes → folded rows, first 12 + filter, boxes removed |
| mission | 1.8 → 1.7 | 1 → 0 | 0 → 0 | no | text showed above the sticky section bar → bar sits at the top |
| metrics | 3.5 → 3.3 | 3 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| creations | 1 → 1 | 0 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| customise | 5.9 → 7.8 | 282 → 0 | 1 → 0 | no | 70 open tab cards → folded; nested box removed |
| forge | 5.2 → 4.8 | 5 → 0 | 0 → 0 | no | model pickers had no frame → framed |
| devices | 2.3 → 2.2 | 4 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| handoff | 2 → 1.9 | 2 → 0 | 0 → 0 | no | file sizes wrapped → one line |
| studio | 2.3 → 3.6 | 5 → 1 | 1 → 0 | no | panel scrolled inside the page → the page scrolls |
| council | 1.2 → 1.1 | 0 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| compare | 1.1 → 1.2 | 0 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| transplant | 1.5 → 1.5 | 1 → 0 | 0 → 0 | no | empty pill drawn as a dot → hidden |
| models | 1.3 → 9.5 | 2 → 0 | 1 → 0 | no | model ids broke mid-word in a wide table → one block per model, page scrolls |
| history | 1 → 1 | 0 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| viz | 1.8 → 1.7 | 3 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| local | 18 → 15.7 | 23 → 1 | 0 → 0 | no | long reach list repeated its hint → compact rows |
| gen | 1 → 1 | 3 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| design | 4.7 → 4.5 | 4 → 0 | 0 → 0 | no | text showed above the sticky section bar → bar sits at the top |
| factory | 1.7 → 1.7 | 11 → 0 | 0 → 0 | no | tick sat above its text → beside the first line |
| graphs | 22.4 → 7.1 | 17 → 0 | 0 → 0 | no | skill table hid its on/off switch off screen → switch visible, first 12 rows + filter |
| guards | 2.9 → 2.8 | 11 → 0 | 0 → 0 | no | tick sat above its text → beside the first line |
| office | 6.1 → 2.1 | 3 → 0 | 0 → 0 | no | generate panel trapped scrolling → the page scrolls |
| reverse | 1.2 → 1.2 | 2 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| modelhub | 5.6 → 5.6 | 17 → 0 | 0 → 0 | no | labels cut the inputs → label above field |
| home | 1.6 → 1.5 | 6 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| nod | 1.1 → 1.1 | 2 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| upgrade | 1.3 → 1.3 | 2 → 0 | 0 → 0 | no | tick sat above its text → beside the first line |
| assistant | 1 → 1 | 12 → 12 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| brain | 4.3 → 4.1 | 7 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| pane | 1.9 → 1.9 | 3 → 0 | 0 → 0 | no | times wrapped; three inputs squeezed in a row → fixed widths, inputs wrap |
| linuxdesk | 1 → 1 | 2 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| unkernel | 3.6 → 3.4 | 8 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| terminal | 3.3 → 3.1 | 7 → 2 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| vo | 5.6 → 5.4 | 4 → 0 | 0 → 0 | no | ticks and stretched buttons → aligned |
| bots | 1.2 → 1.1 | 1 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| study | 1 → 1 | 4 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| three | 3 → 2.9 | 9 → 8 | 0 → 0 | no | stretched buttons → natural height |
| awards | 2 → 2 | 6 → 1 | 0 → 0 | no | tick sat above its text → beside the first line |
| systemone | 3.5 → 3.5 | 21 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| sharness | 3.3 → 3.1 | 1 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| declab | 1.3 → 1.2 | 3 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| plugins | 2.2 → 2.1 | 3 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| games | 2.5 → 2.4 | 4 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| flows | 1 → 1 | 2 → 0 | 0 → 0 | no | “Draw it” squeezed to a circle → normal button |
| replay | 3.1 → 3.1 | 10 → 0 | 0 → 0 | no | tick sat above its text → beside the first line |
| router | 2.7 → 2.7 | 12 → 0 | 0 → 0 | no | tick sat above its text → beside the first line |
| analysis | 1 → 1 | 8 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| evolve | 1.4 → 1.4 | 2 → 0 | 0 → 0 | no | code words in labels each took a line → inline |
| hlab | 2 → 2 | 4 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| playbooks | 2.1 → 2.1 | 5 → 0 | 0 → 0 | no | stretched buttons → natural height |
| learn | 2.3 → 2.2 | 4 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| genui | 3.1 → 3 | 12 → 10 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| artifacts | 1 → 1 | 2 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| frameworks | 6 → 5.9 | 7 → 0 | 0 → 0 | no | double “More” → one |
| tutor | 1 → 1 | 1 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| specs | 1 → 1 | 2 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| harnesshub | 14 → 9.1 | 25 → 0 | 0 → 0 | no | 19 tall cards → folded rows; ticks aligned |
| hsq | 1.8 → 1.8 | 6 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| rea | 2 → 1.9 | 4 → 0 | 0 → 0 | no | tick sat above its text → beside the first line |
| evidence | 1.7 → 1.6 | 0 → 0 | 0 → 0 | no | optional inputs sat above the title → moved into the title card |
| jev | 5 → 4.8 | 13 → 0 | 0 → 0 | no | times wrapped → kept on one line |
| launch | 5.3 → 5.1 | 7 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| webos | 1.2 → 1 | 19 → 2 | 0 → 0 | no | dock hidden behind the tab bar; menu bar wrapped → fills the space above the bar, one-row menu bar; selection box, menus, Browser, Linux windows |
| connect | 3.2 → 3.1 | 2 → 0 | 0 → 0 | no | Nothing particular to this tab; shared changes only |
| help | 2 → 1.9 | 0 → 0 | 0 → 0 | no | choosing a topic looked dead (article far below) → scrolls to the article, with a way back |
| settings | 41.3 → 23.7 | 96 → 60 | 0 → 0 | no | 30 open provider cards → folded to one line; jump list; pinch-zoom switch |

Totals (70 tabs): screens 305.5 → 237.0; small targets 907 → 120; traps 6 → 0.

Shared changes: one look for dropdowns (44 px tall on touch), larger “More”, switches and small buttons, captions left-aligned above fields, equal gaps between cards, ticks beside their text, notices on one line, an “On this page” list under the title of long pages, no pinch zoom in the installed app.
