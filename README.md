# Science Journey 科學之旅: booth guide

## Start the game
1. Plug in the controllers (USB or Bluetooth) **before** opening the game.
2. Double-click `index.html` and it opens in Chrome. No internet is needed.
3. Press **F** (or double-click the screen) for fullscreen.
4. **Click the screen once** (or press any key). Browsers only allow sound after a click or key press. A controller button alone may not turn the sound on.
5. Press any button on each controller once. The 🎮 number at the bottom of the title screen shows how many controllers the game can see.

## Controls
| | Controller | Keyboard backup |
|---|---|---|
| Move / choose | Left stick or D-pad | Arrow keys (or W A S D) |
| Confirm / fire | A (Xbox) · ✕ (PS) · B (Switch) | **Enter** (or Space) |
| Hint | **Y or X** (Xbox) · △ or □ (PS) | **H** |
| Back to menu | Start / Options / + | Esc |

One player only. Either controller works.

On the keyboard, the letter **A** means "move left". Press **Enter** to start. The screen shows "Enter" instead of "A" (and "H" instead of "Y") when no controller is connected.

## iPad / tablet (touch)
On a touch screen **without** a controller, on-screen buttons appear automatically:
- ◀ ▶ ▲ ▼ at the bottom-left
- **A** and **💡** (hint) at the bottom-right
- ⌂ at the top-left (back to menu)

In the menu, just tap a stage card or a language. As soon as a controller is connected, the touch buttons hide. Hold the iPad **sideways (landscape)**. To test the touch buttons on a computer, add `?touch=1` to the address.

The iPad cannot open the files directly. Put everything in the `game` folder online (for example, GitHub + Vercel) and open the link in Safari.

## Menu
- The game opens in **繁體中文** and shows five mission cards. Pick one with ←→ and press A / Enter.
- To change the language, press **↑** to reach the three language buttons (top-right: 繁體中文 · English · 简体中文), then press **←→**. Press **↓** or **A** to go back to the missions. A mouse click also works.
- Each card shows **today's best score** and its rank. Scores are saved on this computer only, with **no names**. A new list starts every day.
- The intro screen shows the goal, the controls, the scores needed for each rank, and a 3-2-1 countdown. Press A to skip to the countdown.
- During play, the sides of the screen show the score, combo, live rank (S / A / B / C), time, today's top 5 and the controls.
- The **hint** is only shown when the player asks for it (Y / H / 💡). After two mistakes in a row, the screen flashes "需要提示？".
- After a stage, the results show the rank, the score and the player's place in today's top 5. After 15 seconds the game returns to the menu. If nobody presses anything, the language resets to 繁體中文 for the next visitor.

## Stages (5 shown)
| Stage | Topic (textbook unit) | Length | Buttons |
|---|---|---|---|
| 脊椎動物分類（中一） | U3: catch only the TARGET group (魚類 / 兩棲類 / 爬行類 / 鳥類 / 哺乳類). Cards fall slowly (about 5–8 s, at most 3–4 on screen); the target changes every 15 s and the board clears. Every animal has a picture. There are trick animals such as 鯨, 蝙蝠, 鴨嘴獸, 企鵝, 鱷魚, 娃娃魚 and 八爪魚 | 45 s | ←→ |
| 水的三態（中一） | U2: heating-curve lab. Heat or cool the sample to the target state and temperature, then submit. The temperature stops at 0 °C and 100 °C while the state changes, and a live graph shows it | 45 s | ←→ + A |
| 酸鹼中和（中二） | U9: universal indicator. Drip HCl or NaOH until the solution is green (pH 7), then test. The pH number stays hidden until you test | 60 s | ←→ (tap = 1 drop, hold = stream) + A |
| 光的反射（中三） | U14: aim the mirror and fire the laser. The preview of the reflected beam gets shorter, so players must use i = r | 45 s | ←→ + A |
| 重力（中三） | U11: land a rocket on the Moon, Mars and Earth. Speed 50 or less is a perfect landing | 45 s | A (hold) + ←→ |

**Hidden (code kept):** 認識生物, 使用顯微鏡, 酸和鹼, 導電體與絕緣體 and 磁性金屬. They are primary-school level or too easy for secondary students. To show one again, remove `ready: false` in `js/stagelist.js`.

No stage takes points away. A wrong move costs a little time and shows the right answer.

To change a stage's length, edit `time:` in `js/stagelist.js`. The rank thresholds (`rank: [B, A, S]`) and the menu order are in the same file. The rank numbers are estimates from a test program, so adjust them after the student trial.

After editing any `.js` file, change the number in `?v=20261207h` in `index.html` (for example, to today's date) so Chrome loads the new version.

## Fix the wording
All text is in `js/i18n.js` (English / 简体 / 繁體).
Animals, pH colours and fun facts are in `js/content.js`.
Save the file, then reload the page.

## Copy to another computer
Copy everything in the `game` folder (for example, to a USB stick). Every file inside is needed.
