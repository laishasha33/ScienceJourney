# Science Journey 科學之旅: booth guide

## Start the game
1. Plug in the controllers (USB or Bluetooth) **before** opening the game.
2. Double-click `index.html` and it opens in Chrome. No internet is needed.
3. Press **F** (or double-click the screen) for fullscreen.
4. Press any button on each controller once. The 🎮 number at the bottom of the title screen shows how many controllers the game can see.

## Controls
| | Controller | Keyboard backup |
|---|---|---|
| Move / choose | Left stick or D-pad | Arrow keys (or W A S D) |
| Confirm / fire | A (Xbox) · ✕ (PS) · B (Switch) | **Enter** (or Space) |
| Back to menu | Start / Options / + | Esc |

One player only. Either controller works.

On the keyboard, the letter **A** means "move left". Press **Enter** to start. The screen shows "Enter" instead of "A" when no controller is connected.

## iPad / tablet (touch)
On a touch screen **without** a controller, on-screen buttons appear automatically: ◀ ▶ ▲ ▼ (bottom-left), **A** (bottom-right) and ⌂ (top-left, back to menu). In the menu, just tap a stage card or a language. As soon as a controller is connected, the touch buttons hide. Hold the iPad **sideways (landscape)**. To test the touch buttons on a computer, add `?touch=1` to the address.

The iPad cannot open the files directly: put the whole `game` folder online (e.g. GitHub + Vercel) and open the link in Safari.

## Menu
- The game opens in **繁體中文**, showing three stage cards. Pick one with ←→ and press A / Enter.
- To change the language: press **↑** to reach the three language buttons (top-right: 繁體中文 · English · 简体中文), then **←→**. Press **↓** or **A** to go back to the stages. A mouse click also works.
- After a stage, the results show for 15 seconds, then the game returns to the menu. If nobody presses anything, the language resets to 繁體中文 for the next visitor.

## Stages (8)
| Stage | Topic | Length | Buttons |
|---|---|---|---|
| 認識生物（中一） | Unit 3: catch only living things | 45 s | ←→ |
| 水的三態（中一） | Unit 2: press A to heat the droplet and fly through the gaps; higher = colder, so it turns from 水汽 to 水 to 冰 | 45 s | A (or ▲) |
| 使用顯微鏡（中一） | Unit 4: focus the microscope, then take a photo | 45 s | ↑↓ + A |
| 酸和鹼（中二） | Unit 9: 36 items, each once, with a hint | 60 s | ←→ |
| 導電體與絕緣體（中二） | Unit 8: 19 objects, each once; bulb lights for conductors | 45 s | ←→ |
| 光的反射（中三） | Unit 14: aim the mirror, fire the laser | 45 s | ←→ + A |
| 磁性金屬（中三） | Unit 13: crane + magnet; not all metals are magnetic | 45 s | ←→ + A |
| 重力（中三） | Unit 11: land a rocket on the Moon, Mars and Earth | 45 s | A (hold) + ←→ |

No stage takes points away: a wrong move costs a little time and shows the right answer.

To change a stage's length, edit `time:` in `js/stagelist.js`. The star thresholds are there too (`stars:`), and so is the menu order. To hide a stage, add `ready: false`.

After editing any `.js` file, change the number in `?v=20261201e` in `index.html` (for example, to today's date) so Chrome loads the new version.

## Fix the wording
All text is in `js/i18n.js` (English / 简体 / 繁體).
Items, pH values and fun facts are in `js/content.js`.
Save the file, then reload the page.

## Copy to another computer
Copy the whole `game` folder (for example, to a USB stick). Every file inside is needed.
