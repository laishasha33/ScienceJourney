# Brain Rush 腦力衝刺: booth guide

(Called Science Journey 科學之旅 until 7 Dec 2026. The web address stays https://sciencejourney.vercel.app/.)

## Start the game
1. Plug in the controllers (USB or Bluetooth) **before** opening the game.
2. Double-click `index.html` and it opens in Chrome. No internet is needed.
3. Press **F** (or double-click the screen) for fullscreen.
4. **Click the screen once** (or press any key). Browsers only allow sound after a click or key press. A controller button alone may not turn the sound on.
5. **Background music** plays on the menu and during the game. To switch it off or on, press **M**, or use the **♪ 開 / ♪ 關** button at the top-right of the menu (controller: ↑ to the language bar, → to ♪, then A; iPad: tap it). The choice is remembered on that computer.
6. Press any button on each controller once. The 🎮 number at the bottom of the title screen shows how many controllers the game can see.

## Controls
| | Controller | Keyboard backup |
|---|---|---|
| Move / choose | Left stick or D-pad | Arrow keys (or W A S D) |
| Confirm / fire | A (Xbox) · ✕ (PS) · B (Switch) | **Enter** (or Space) |
| Hint | **Y or X** (Xbox) · △ or □ (PS) | **H** |
| Back to menu | Start / Options / + | Esc |
| Music on / off | ♪ button on the menu | **M** |

One player only. Either controller works.

On the keyboard, the letter **A** means "move left". Press **Enter** to start. The screen shows "Enter" instead of "A" (and "H" instead of "Y") when no controller is connected.

## iPad / tablet (touch)
On a touch screen **without** a controller, on-screen buttons appear automatically:
- ◀ ▶ ▲ ▼ at the bottom-left
- **A** and **💡** (hint) at the bottom-right
- ⌂ at the top-left (back to menu)

In the menu, just tap a stage card, a language or ♪. On the results screen, tap 再玩一次 or 其他任務 (the D-pad hides there). As soon as a controller is connected, the touch buttons hide. Hold the iPad **sideways (landscape)**. To test the touch buttons on a computer, add `?touch=1` to the address.

The iPad cannot open the files directly. Put everything in the `game` folder online (for example, GitHub + Vercel) and open the link in Safari.

## Menu
- The game opens in **繁體中文**. Mission cards are grouped in subject tabs: **科學 · 數學 · 英文**. A tab only appears when it has a game that is switched on (see "Maths and English" below); with science only, there are no tabs.
- Pick a card with ←→ and press A / Enter. To change the subject, press **↑** to reach the tabs, then **←→** (the cards change at once), then **↓** or **A** back to the cards. iPad: tap a tab.
- To change the language, press **↑** again (from the tabs) to reach the top bar (繁體中文 · English · 简体中文 · ♪), then press **←→**. Press **↓** or **A** to go back. A mouse click also works.
- Each card shows **today's best score** and its rank. Scores are saved on this computer only, with **no names**. A new list starts every day.
- The intro screen shows the goal, the controls, the scores needed for each rank, and a 3-2-1 countdown. Press A to skip to the countdown.
- During play, the sides of the screen show the score, combo, live rank (S / A / B / C), time, today's top 5 and the controls.
- The **hint** is only shown when the player asks for it (Y / H / 💡). After two mistakes in a row, the screen flashes "需要提示？".
- **FEVER:** 5 right answers in a row double every point until the next mistake (magenta frame, faster music layer). Combo +5 starts at the 3rd in a row.
- The game gets harder during a round: a **LEVEL 2 / LEVEL 3** banner appears, and **最後 10 秒！** in the last 10 seconds (the music speeds up).
- After a stage, the results show the rank, the score and the player's place in today's top 5. Two buttons: **再玩一次** (default, press A) and **其他任務** (←→ then A; on an iPad just tap). After 15 seconds the game returns to the menu. If nobody presses anything, the language resets to 繁體中文 for the next visitor.

## Science stages (5)
| Stage | Topic (textbook unit) | Length | Buttons |
|---|---|---|---|
| 脊椎動物分類（中一） | U3 (p.17 and the 5 groups): sorting game. ONE animal falls at a time (about 3.4–3.8 s if left alone; the boxes show only the group names, the features are in the hint). Move it into one of 6 boxes: 魚類 / 兩棲類 / 爬行類 / 鳥類 / 哺乳類 / 無脊椎動物. A drops it at once for a ⚡ speed bonus (up to +10). Easy animals first; from level 2, trick animals (鯨, 蝙蝠, 鴨嘴獸, 企鵝, 海馬, 八爪魚…, +5 each). No animal comes twice in one round (44 animals); 再玩一次 shows new animals first | 45 s | ←→ + A |
| 水的三態（中一） | U2: "heating-curve run". The temperature–time graph scrolls; steer the line through each gate (冰 / 水 / 水汽 + a temperature band). At 0 °C and 100 °C the line goes flat while the state changes, so players must start heating or cooling early. Holding the button speeds up the change; after melting or boiling it starts slowly again. Gates come faster and narrower | 45 s | ↑ or → heat, ↓ or ← cool |
| 酸鹼中和（中二） | U9: universal indicator. Drip HCl or NaOH until the solution is green (pH 7), then test. The pH number stays hidden until you test. Speed bonus (up to +10) per flask. From flask 4 the flasks start further from neutral; from flask 7 the colour chart is hidden | 60 s | ←→ (tap = 1 drop, hold = stream) + A |
| 光的反射（中三） | U14: aim the mirror and fire the laser. The first 2 targets show the whole reflected beam (practice); then the preview gets shorter with every hit, so players must use i = r. Centre hit = BULLSEYE +10. From the 7th hit the target drifts | 45 s | ←→ + A |
| 重力（中三） | U11: land a rocket on the Moon, Mars and Earth. Speed 50 or less is a perfect landing | 45 s | A (hold) + ←→ |

## Maths and English (added 7 Dec)
| Stage | Topic | Length | Buttons |
|---|---|---|---|
| 正負數（中一） | Directed numbers. Drive a lift (floors +10 … −10) to the answer of a sum like (+3) + (−5), open the doors. L1 + −, L2 × ÷, L3 two steps. Speed bonus | 45 s | ↑↓ + A |
| 直角坐標（中一） | Shoot the alien at a point. The other 3 aliens sit on the usual mistakes (x / y swapped, wrong sign, the starting point). L1 read a point (first 2 show the crosshair's point), L2 reflect / translate, L3 no numbers on the axes | 45 s | ←→↑↓ + A |
| 畢氏定理（中二） | Fire engine rescues a cat: two lengths are given, choose the third (1–30 m). L1 the ladder, L2 a shorter side, L3 mixed, bigger numbers | 45 s | ↑↓ (hold = fast) + A |
| 動詞時態（中一） | A sentence with a blank; move the falling blank into the right verb-form box (4 boxes). L1 present / past, L2 continuous / present perfect, L3 passive. A drops it early for a speed bonus | 45 s | ←→ + A |
| 英文串字（中一） | Snake: eat the letters in order to spell the word for the picture. The edges are open. Hold A = faster. Crashing only stops the snake for 1 s | 45 s | ←→↑↓, hold A |
| 改錯（中三） | Find the one wrong word, then pick the right correction out of 3 | 45 s | ←→ + A |

All questions are in `js/content_math_eng.js`. **They are hidden on the normal link until a maths / English teacher approves them.**
- To see them anyway (for testing or the student trial), add `?all` to the address: https://sciencejourney.vercel.app/?all
- The question sheet for the teachers is `題目表_數學英文.html` in the promotion folder (not uploaded). It is made from the game file, so it always matches: run `node tools/make_question_sheet.js` after changing a question.
- When a teacher approves a game, change `approved: false` to `approved: true` for that game in `js/stagelist.js`.
- The grade in each card name (e.g. 「（中一）」) is also waiting for the teachers to confirm. The names are in `js/i18n.js`.
- Rank lines for these 6 games are estimates from test programs that play like people.

**Hidden (code kept):** 認識生物, 使用顯微鏡, 酸和鹼, 導電體與絕緣體 and 磁性金屬. They are primary-school level or too easy for secondary students. To show one again, remove `ready: false` in `js/stagelist.js`.

No stage takes points away. A wrong move costs a little time and shows the right answer.

To change a stage's length, edit `time:` in `js/stagelist.js`. The rank thresholds (`rank: [B, A, S]`) and the menu order are in the same file. All rank numbers are estimates. For 脊椎動物分類, 水的三態 and 酸鹼中和 they come from test programs that play like people (a casual player ≈ B, a good player ≈ A; FEVER doubles points, so S needs a long streak). For 光的反射 and 重力 they are guesses, so check those two first after the student trial.

The version before the 7 Dec gameplay overhaul is kept in `backup/game_20261207h/`, and the version before the maths / English games (science only, still called 科學之旅) in `backup/game_20261207m/` (both in the promotion folder, not uploaded).

After editing any `.js` file, change the number in `?v=20261207r` in `index.html` (for example, to today's date) so Chrome loads the new version.

## Fix the wording
All text is in `js/i18n.js` (English / 简体 / 繁體).
Animals, pH colours and fun facts are in `js/content.js`.
Save the file, then reload the page.

## Copy to another computer
Copy everything in the `game` folder (for example, to a USB stick). Every file inside is needed.
