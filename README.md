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
| Back to menu | Start / Options / + | Esc |
| Music on / off | ♪ button on the menu | **M** |

One player only. Either controller works.

On the keyboard, the letter **A** means "move left". Press **Enter** to start. The screen shows "Enter" instead of "A" when no controller is connected.

## iPad / tablet (touch)
On a touch screen **without** a controller, on-screen buttons appear automatically:
- ◀ ▶ ▲ ▼ at the bottom-left
- **A** at the bottom-right
- ⌂ at the top-left (back to menu)

In the menu, just tap a stage card, a language or ♪. On the results screen, tap 再玩一次 or 其他任務 (the D-pad hides there). As soon as a controller is connected, the touch buttons hide. Hold the iPad **sideways (landscape)**. To test the touch buttons on a computer, add `?touch=1` to the address.

The iPad cannot open the files directly. Put everything in the `game` folder online (for example, GitHub + Vercel) and open the link in Safari.

## Menu
- The game opens in **繁體中文**. Mission cards are grouped in subject tabs: **科學 · 數學 · 英文**. A tab only appears when it has a game that is switched on (see "Maths and English" below); with science only, there are no tabs.
- Pick a card with ←→ and press A / Enter. To change the subject, press **↑** to reach the tabs, then **←→** (the cards change at once), then **↓** or **A** back to the cards. iPad: tap a tab.
- To change the language, press **↑** again (from the tabs) to reach the top bar (繁體中文 · English · 简体中文 · ♪), then press **←→**. Press **↓** or **A** to go back. A mouse click also works.
- **10 Dec (fun pass while the user slept):** 水的三態 has ⭐ stars between the gates (+3 each; same fair gate rhythm); 酸鹼中和 has a TARGET pH (level 1 always pH 7, later e.g. pH 4 or 10 — marked on the chart and shown next to the flask) and lasts 45 s; 光的反射 has 3 targets at once (20 / 25 / 30 points); 重力 has ⭐ stars (+5), a centre-landing bonus (+10) and a moving pad on Earth; 詞彙打地鼠 and 大過定細過 last 45 s; the English banks have about 100 sentences each.
- **Animal pictures (9 Dec):** 壁虎 and 盧氏小樹蛙 have their own drawn pictures (they shared 🦎 / 🐸 with 蜥蜴 / 青蛙); 蠑螈 (side view, HK-newt colours), 娃娃魚 (from above) and 六角恐龍 (front view, 6 gills) no longer share one shape; 鰻魚, 海馬, 鴕鳥, 奇異鳥 and 鴨嘴獸 were redrawn. Preview of all 44: `tools/preview_animals.html` (open it through a local web server; not uploaded).
- **Wide screens (8–9 Dec):** every game uses the whole width of the screen (bigger cards and boxes; score and time in the top bar, no side panels). On an iPad they keep the normal size between the touch buttons. 
- The menu is kept clean (8 Dec): only the title, the subject tabs and the cards. Each card shows just the icon, the name, the length and **today's best score** with its rank (no description line; the old `tag` texts are still in `js/i18n.js` but not shown).
- Each card shows **today's best score** and its rank. Scores are saved on this computer only, with **no names**. A new list starts every day.
- The intro screen shows only the name, a one-line mission and the controls, then a 3-2-1 countdown. Press A to skip to the countdown. (Since 8 Dec: no rank scores, no FEVER line, no hint line — the user wants clean screens.)
- During play, the sides of the screen show the score, combo, live rank (S / A / B / C), time, today's top 5 and the controls.
- **No hints** (removed 8 Dec, the user's choice), except 合24 (its own 💡 button, added 9 Dec). A wrong move still shows the right answer. The hint texts stay in `js/i18n.js`, unused.
- **FEVER:** 5 right answers in a row double every point until the next mistake (magenta frame, faster music layer). Combo +5 starts at the 3rd in a row.
- The game gets harder during a round: a **LEVEL 2 / LEVEL 3** banner appears, and **最後 10 秒！** in the last 10 seconds (the music speeds up).
- After a stage, the results show the rank, the score and the player's place in today's top 5. Two buttons: **再玩一次** (default, press A) and **其他任務** (←→ then A; on an iPad just tap). After 15 seconds the game returns to the menu. If nobody presses anything, the language resets to 繁體中文 for the next visitor.

## Science stages (5)
| Stage | Topic (textbook unit) | Length | Buttons |
|---|---|---|---|
| 脊椎動物分類 | U3 (p.17 and the 5 groups): sorting game. ONE animal falls at a time (about 3.4–3.8 s if left alone; the boxes show only the group names, the features are in the hint). Move it into one of 6 boxes: 魚類 / 兩棲類 / 爬行類 / 鳥類 / 哺乳類 / 無脊椎動物. A drops it at once for a ⚡ speed bonus (up to +10). Easy animals first; from level 2, trick animals (鯨, 蝙蝠, 鴨嘴獸, 企鵝, 海馬, 八爪魚…, +5 each). No animal comes twice in one round (44 animals); 再玩一次 shows new animals first | 45 s | ←→ + A |
| 水的三態 | U2: "heating-curve run". The temperature–time graph scrolls; steer the line through each gate (冰 / 水 / 水汽 + a temperature band). At 0 °C and 100 °C the line goes flat while the state changes, so players must start heating or cooling early. Holding the button speeds up the change; after melting or boiling it starts slowly again. Gates come faster and narrower | 45 s | ↑ or → heat, ↓ or ← cool |
| 酸鹼中和 | U9: universal indicator. Drip HCl or NaOH until the solution is green (pH 7), then test. The pH number stays hidden until you test. Speed bonus (up to +10) per flask. From flask 4 the flasks start further from neutral; from flask 7 the colour chart is hidden | 60 s | ←→ (tap = 1 drop, hold = stream) + A |
| 光的反射 | U14: aim the mirror and fire the laser. The first 2 targets show the whole reflected beam (practice); then the preview gets shorter with every hit, so players must use i = r. Centre hit = BULLSEYE +10. From the 7th hit the target drifts | 45 s | ←→ + A |
| 重力 | U11: land a rocket on the Moon, Mars and Earth. Speed 50 or less is a perfect landing | 45 s | A (hold) + ←→ |

## Maths and English (added 7 Dec; 正負數 / 直角坐標 / 畢氏定理 removed 9 Dec — not fun; code in backup/removed_maths_20261209/)
| Stage | Topic | Length | Buttons |
|---|---|---|---|
| 合24 | Make 24 (added 8 Dec, like the GeoGebra activity 「合 24」). 4 playing cards (A = 1, J/Q/K = 10). A on a card, A on + − × ÷, A on a second card: the two cards become one card with the result (fractions and negatives allowed). Last card = 24 → 30 + speed bonus (up to +20). 💡 (or Y / H) = hint: the next step lights up green (a hand solved with a hint gives 20, no speed bonus; the only game with hints, the user's wish 9 Dec; 💡 pulses after 20 s on one hand). ↺ starts the hand again, ⏭ shows the answer and deals a new hand. GOLD hands (fractions only) +20. Hands come from `js/content_m24.js`: all 566 hands of 1–10 that make 24, solved in advance by `node tools/make_24_table.js` | 180 s | ←→↑↓ + A |
| 大過定細過 | Compare two cards (10 Dec: BOTH face up — a face-down card made it luck). Pick the sign between them: ◀ = <, ▶ = >, A = = (e.g. 1/2 and 50%). 5 s → 4 s per pair (too slow = a miss, no points lost). Fractions, decimals, %, indices, roots, π; a wrong answer shows the right comparison in green | 45 s | ◀ ▶ + A |
| 方程衝刺 | Equation Dash (10 Dec): a lane racer. Solve the equation at the top (3x + 5 = 20, 2(x + 3) = 14, 5x − 3 = 2x + 9, x/3 + 2 = 6) and steer into the lane with the right x before the gate arrives; hold A = turbo. Every right gate speeds the car up; the 2 wrong answers are common mistakes. Equations are made by the program, every answer checked by a test | 45 s | ←→, hold A |
| 數學賽車 / 數學生存戰 | **The maths teacher's own web games** (kart.mathehk.com, gun.mathehk.com), added 9 Dec. **Hidden until the ★ at the bottom-right of the menu is pressed** (click it, or with a controller press ↓ below the cards and then HOLD A for 2 s — a ring fills up; do the same again to hide them; they are hidden again whenever the page is reloaded). The card opens the site full screen inside this page; 「✕ 返回」 (mouse) or the controller's Start button comes back to the menu (Esc goes to the teacher's game, not to ours). Keyboard only (賽車) or keyboard + mouse (生存戰), **needs the internet**; no controller, no iPad; no score in our top 5 | — | keyboard |
| 動詞時態 | A sentence with a blank; move the falling blank into the right verb-form box (4 boxes). L1 present / past, L2 continuous / present perfect, L3 passive. A drops it early for a speed bonus | 45 s | ←→ + A |
| 詞彙打地鼠 | **Word Whack** (9 Dec, replaces the snake game 英文串字, which students found too fast; its code is kept, hidden). A topic sits in the middle (e.g. 🍳 KITCHEN); 4 holes = the 4 D-pad directions. Moles hold English words: whack the ones that fit the topic. The topic changes every 15 s. Wrong whack: no points lost, a short daze, the mole shows where its word belongs (e.g. pillow → 🛏️). 14 topics, word lists in `js/content_math_eng.js` (SJ.WHACK_TOPICS; no word is in two topics) | 60 s | ↑ → ↓ ← |
| 改錯 | Find the one wrong word, then pick the right correction out of 3. Since 9 Dec: the cursor starts on a random word (never the wrong one), and EVERY question ends on the correct sentence in green (the wrong word only small and crossed out above), so students remember the right form | 45 s | ←→ + A |

All questions are in `js/content_math_eng.js`. **Since 8 Dec all 6 games show on the normal link** (https://sciencejourney.vercel.app/); `?all` is no longer needed.
- The maths / English teachers still check the questions. The question sheet for them is `題目表_數學英文.html` in the promotion folder (not uploaded). It is made from the game file, so it always matches: run `node tools/make_question_sheet.js` after changing a question.
- If a teacher does not approve a game, change `approved: true` to `approved: false` for that game in `js/stagelist.js`. It is then hidden on the normal link and shows only with `?all` at the end of the address.
- Game names have **no grade label** such as 「（中一）」 (the user's choice, 8 Dec). The level of each game is only on the teachers' sheet. The names are in `js/i18n.js`.
- Rank lines for these 6 games are estimates from test programs that play like people.

**Hidden (code kept):** 認識生物, 使用顯微鏡, 酸和鹼, 導電體與絕緣體 and 磁性金屬. They are primary-school level or too easy for secondary students. To show one again, remove `ready: false` in `js/stagelist.js`.

No stage takes points away. A wrong move costs a little time and shows the right answer.

To change a stage's length, edit `time:` in `js/stagelist.js`. The rank thresholds (`rank: [B, A, S]`) and the menu order are in the same file. All rank numbers are estimates. For 脊椎動物分類, 水的三態 and 酸鹼中和 they come from test programs that play like people (a casual player ≈ B, a good player ≈ A; FEVER doubles points, so S needs a long streak). For 光的反射 and 重力 they are guesses, so check those two first after the student trial.

The version before the 7 Dec gameplay overhaul is kept in `backup/game_20261207h/`, and the version before the maths / English games (science only, still called 科學之旅) in `backup/game_20261207m/` (both in the promotion folder, not uploaded).

After editing any `.js` file, change the number in `?v=20261210d` in `index.html` (for example, to today's date) so Chrome loads the new version.

## Fix the wording
All text is in `js/i18n.js` (English / 简体 / 繁體).
Animals, pH colours and fun facts are in `js/content.js`.
Save the file, then reload the page.

## Copy to another computer
Copy everything in the `game` folder (for example, to a USB stick). Every file inside is needed.
