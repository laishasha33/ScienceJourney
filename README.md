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
| Back to menu | **⌂** button at the top of the game (click) · **SELECT** (one press, also in a game) | Esc |
| ❓ How to play (pauses) | Y | H |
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
- **10 Dec evening (user's choices):** fast games last **50 s** (合24 stays 180 s); rank lines re-set with the test players. 🍬 **rank A or S wins a candy** at the booth (shown on the results screen; a test checks that pressing at random does not reach A — see 10 Dec afternoon: very rare, not never). A wrong answer costs 5 (never below 0) only in 詞彙打地鼠 and 大過定細過, where random pressing scored. 大過定細過: press the side of the bigger card. 水的三態: gates about 1 s further apart (more time to react). 詞彙打地鼠: 3 topics per round (a third each). +14 animals; 改錯 +23 preposition questions; question banks now use every question before any comes back (while the page is open).
- **10 Dec morning (first real-controller test + user's choices):** the NS21 in its first mode on the Mac gave other button numbers (B read as "held") and the game played by itself; after the user changed the controller, /pad.html passed. pad.html now has a 按鍵記錄 box (every button / axis change, "held at start", "flickering") for checking a controller at the booth. **A wrong answer costs 5 in every game where you pick an answer** (11 games); not in 冰壺, 水的三態, 翻翻樂, 合24. The ❓ steps say so. **⌂ exit button** at the top of every game (left of ❓): click it, or hold SELECT 1 s (it fills up red), or Esc. Holding the stick into a wrong letter (字母尋寶) costs 5 once, not again and again; a wrong number landing on the stunned basket (數字接接樂) costs nothing more. 數字接接樂 A line 200 → 185 (a good test player now scores about 200, was 227). Later: SELECT quits a game with ONE press (holding 1 s did not work for the user). HOME was tried (red, easy to see) but the Mac ALSO opened its own home screen (Windows would open the Xbox Game Bar), so it was taken out again: SELECT only (staff tell students; booth PCs are Windows — turn off the Game Bar controller button). 大過定細過 keys swapped: ◀ = <, ▶ = >. Version 20261210o.
- **10 Dec afternoon (prize test, user: 亂選不能拿到獎品):** the old prize test took the best of only 2–4 rounds. 300 rounds of each blind way of pressing (random fast / slow, one direction held, ◀▶ in turn, A in a rhythm …) at both widths found A in 4 games: 大過定細過 (◀▶ in turn: about 1 round in 12), 詞彙打地鼠 (very fast mashing: 1 in 30), 摩擦力冰壺 (A in a steady rhythm: 1 in 60), 數字接接樂 (sweeping: 1 in 40 on a narrow screen, 1 in 300 at the booth width). Fixes: 大過定細過 more "=" pairs (about 1 in 5), the right comparison stays 2.5 s after a wrong sign, A line 340 → 380; 詞彙打地鼠 whacking an EMPTY hole sticks the hammer 0.5 s (💫, no points lost); 冰壺 a miss waits 2.2 s before the next stone (a hit 1 s). 數字接接樂 unchanged (longer stun or fewer right numbers did not help, or hurt thinking players more). Now: blind play reaches A in at most about 1 round in 200–400 in those games, 0 in 300 in the other 11; the thinking test players still reach A. tests/prize.test.js plays 200 rounds of each blind way at 1600 wide (≤ 1 in 100 allowed). Version 20261210p.
- **10 Dec afternoon (user):** the results screen now **stays until A** (or a click / SELECT / Esc) — it used to go back to the menu after 15 s, too quick for a helper to see the 🍬. Presses in the first 1 s are ignored (2 s on a 🍬 screen, so a child still pressing A does not skip it). The "返回選單 N" countdown is gone. Version 20261210q.
- **10 Dec night (user asleep, asked for 2 more maths + 2 more English games for everyone, leaning to primary pupils):** 算術射氣球, 數字接接樂, 英文翻翻樂, 字母尋寶 (each has tests for its content, its mechanics, no repeats and rank lines from test players). 重力 → 摩擦力冰壺. tests/prize.test.js now also tries lazy play (never moving, only A, one direction held, two keys in turn): no game gives rank A for that. 大過定細過: bigger / smaller is now 50 / 50 (pressing ◀ ▶ in turn used to give an A). 題目表 has the 4 new games.
- **Animal pictures (9 Dec):** 壁虎 and 盧氏小樹蛙 have their own drawn pictures (they shared 🦎 / 🐸 with 蜥蜴 / 青蛙); 蠑螈 (side view, HK-newt colours), 娃娃魚 (from above) and 六角恐龍 (front view, 6 gills) no longer share one shape; 鰻魚, 海馬, 鴕鳥, 奇異鳥 and 鴨嘴獸 were redrawn. Preview of all 44: `tools/preview_animals.html` (open it through a local web server; not uploaded).
- **Wide screens (8–9 Dec):** every game uses the whole width of the screen (bigger cards and boxes; score and time in the top bar, no side panels). On an iPad they keep the normal size between the touch buttons. 
- The menu is kept clean (8 Dec): only the title, the subject tabs and the cards. Each card shows just the icon, the name, the length and **today's best score** with its rank (no description line; the old `tag` texts are still in `js/i18n.js` but not shown).
- Each card shows **today's best score** and its rank. Scores are saved on this computer only, with **no names**. A new list starts every day.
- The intro screen shows only the name, a one-line mission and the controls, then a 3-2-1 countdown. Press A to skip to the countdown. (Since 8 Dec: no rank scores, no FEVER line, no hint line — the user wants clean screens.)
- During play, the sides of the screen show the score, combo, live rank (S / A / B / C), time, today's top 5 and the controls.
- **No hints** (removed 8 Dec, the user's choice), except 合24 (its own 💡 button, added 9 Dec). A wrong move still shows the right answer. The hint texts stay in `js/i18n.js`, unused.
- **FEVER:** 5 right answers in a row double every point until the next mistake (magenta frame, faster music layer). Combo +5 starts at the 3rd in a row.
- The game gets harder during a round: a **LEVEL 2 / LEVEL 3** banner appears, and **最後 10 秒！** in the last 10 seconds (the music speeds up).
- After a stage, the results show the rank, the score and the player's place in today's top 5. Two buttons: **再玩一次** (default, press A) and **其他任務** (←→ then A; on an iPad just tap). The results screen stays until someone presses A (or SELECT / Esc for the menu) — since 10 Dec, so a helper can see the 🍬.

## Science stages (5)
| Stage | Topic (textbook unit) | Length | Buttons |
|---|---|---|---|
| 脊椎動物分類 | U3 (p.17 and the 5 groups): sorting game. ONE animal falls at a time (about 3.4–3.8 s if left alone; the boxes show only the group names, the features are in the hint). Move it into one of 6 boxes: 魚類 / 兩棲類 / 爬行類 / 鳥類 / 哺乳類 / 無脊椎動物. A drops it at once for a ⚡ speed bonus (up to +10). Easy animals first; from level 2, trick animals (鯨, 蝙蝠, 鴨嘴獸, 企鵝, 海馬, 八爪魚…, +5 each). No animal comes twice in one round (58 animals); 再玩一次 shows new animals first | 50 s | ←→ + A |
| 水的三態 | U2: "heating-curve run". The temperature–time graph scrolls; steer the line through each gate (冰 / 水 / 水汽 + a temperature band). At 0 °C and 100 °C the line goes flat while the state changes, so players must start heating or cooling early. Holding the button speeds up the change; after melting or boiling it starts slowly again. Gates come faster and narrower | 50 s | ↑ or → heat, ↓ or ← cool |
| 酸鹼中和 | U9: universal indicator. Drip HCl or NaOH until the solution is green (pH 7), then test. The pH number stays hidden until you test. Speed bonus (up to +10) per flask. From flask 4 the flasks start further from neutral; from flask 7 the colour chart is hidden | 60 s | ←→ (tap = 1 drop, hold = stream) + A |
| 光的反射 | U14: aim the mirror and fire the laser. The first 2 targets show the whole reflected beam (practice); then the preview gets shorter with every hit, so players must use i = r. Centre hit = BULLSEYE +10. From the 7th hit the target drifts | 50 s | ←→ + A |
| 摩擦力冰壺 | Friction (10 Dec, replaces 重力 — hidden with `ready: false`, code kept). The power bar swings; press A to push the stone; it slides on ice / wood / carpet (μ 1 / 1.5 / 2.2) and stops when the push energy is used up (distance = energy ÷ μ). Rings: centre +30, +20, +10; a miss costs no points (太大力 / 太輕力) but the next stone comes after 2.2 s (a hit: 1 s; 10 Dec afternoon). Level 1: ice, wood, carpet, with a preview of where it would stop (first 3 shots); level 2: random surface; level 3: two surfaces | 50 s | A |

## Maths and English (added 7 Dec; 正負數 / 直角坐標 / 畢氏定理 removed 9 Dec — not fun; code in backup/removed_maths_20261209/)
| Stage | Topic | Length | Buttons |
|---|---|---|---|
| 合24 | Make 24 (added 8 Dec, like the GeoGebra activity 「合 24」). 4 playing cards (A = 1, J/Q/K = 10). A on a card, A on + − × ÷, A on a second card: the two cards become one card with the result (fractions and negatives allowed). Last card = 24 → 30 + speed bonus (up to +20). 💡 (or Y / H) = hint: the next step lights up green (a hand solved with a hint gives 20, no speed bonus; the only game with hints, the user's wish 9 Dec; 💡 pulses after 20 s on one hand). ↺ starts the hand again, ⏭ shows the answer and deals a new hand. GOLD hands (fractions only) +20. Hands come from `js/content_m24.js`: all 566 hands of 1–10 that make 24, solved in advance by `node tools/make_24_table.js` | 180 s | ←→↑↓ + A |
| 大過定細過 | Compare two cards (10 Dec: BOTH face up — a face-down card made it luck). Read it as "left ? right" (10 Dec morning, the arrow points the same way as the sign): ◀ = < (left smaller), ▶ = > (left bigger), A = = (e.g. 1/2 and 50%). A wrong sign costs 5 (never below 0) and the right comparison stays 2.5 s. About 1 pair in 5 is "=". 5 s → 4 s per pair (too slow = a miss, no points lost). Fractions, decimals, %, indices, roots, π; a wrong answer shows the right comparison in green | 50 s | ◀ ▶ + A |
| 方程衝刺 | Equation Dash (10 Dec): a lane racer. Solve the equation at the top (3x + 5 = 20, 2(x + 3) = 14, 5x − 3 = 2x + 9, x/3 + 2 = 6) and steer into the lane with the right x before the gate arrives; hold A = turbo. Every right gate speeds the car up; the 2 wrong answers are common mistakes. Equations are made by the program, every answer checked by a test | 50 s | ←→, hold A |
| 算術射氣球 | Balloon Pop (10 Dec night, primary-friendly). A sum at the top; numbered balloons rise in 5 lanes; ←→ move the launcher, A shoots. ONE shot per sum (a wrong balloon ends it and costs 5, answer shown in green; too slow costs nothing). L1 + − within 20 → L2 times tables, + within 50 → L3 ÷, + − within 100; never below 0; all checked by tests | 50 s | ←→ + A |
| 數字接接樂 | Number Catch (10 Dec night, primary-friendly). A rule at the top (雙數 / 3 的倍數 / 答案是 10 …); numbers fall; ←→ moves the basket, catch only the ones that fit (+10). A wrong catch: −5, combo stops, basket stunned 1 s. 3 rules a round (one per level) | 50 s | ←→ |
| 腦力賽車 | **Kart racing with maths questions** (added 11 Dec): the maths teacher's kart game rebuilt with no Nintendo material (own karts, animal drivers, items 飛天翼 / 貓咪泡泡 / 冰凍雪花, CC BY music by Kevin MacLeod, credit on its cover). Files: kart/index.html + kart/music/. On the menu for everyone. Opens full screen inside this page; hold B to drive, A item, START pauses in the kart; SELECT, Esc or 「✕ 返回」 comes back. Controller or keyboard, works offline, no iPad; its own result screen and grade (🍬 at A/S), no score in our top 5 | 3 laps | controller |
| 數學生存戰 | **The maths teacher's own web game** (gun.mathehk.com), added 9 Dec. **Hidden until the ★ at the bottom-right of the menu is pressed** (click it, or with a controller press ↓ below the cards and then HOLD A for 2 s). Opens the site full screen inside this page; 「✕ 返回」, SELECT or START comes back. Keyboard + mouse, **needs the internet**; no controller, no iPad; no score in our top 5 | — | keyboard |
| 動詞時態 | A sentence with a blank; move the falling blank into the right verb-form box (4 boxes). L1 present / past, L2 continuous / present perfect, L3 passive. A drops it early for a speed bonus | 50 s | ←→ + A |
| 詞彙打地鼠 | **Word Whack** (9 Dec, replaces the snake game 英文串字, which students found too fast; its code is kept, hidden). A topic sits in the middle (e.g. 🍳 KITCHEN); 4 holes = the 4 D-pad directions. Moles hold English words: whack the ones that fit the topic. The topic changes every 15 s. Wrong whack: −5 (since 10 Dec), a short daze, the mole shows where its word belongs (e.g. pillow → 🛏️). An empty hole: no points lost, the hammer is stuck 0.5 s (10 Dec afternoon). 14 topics, word lists in `js/content_math_eng.js` (SJ.WHACK_TOPICS; no word is in two topics) | 60 s | ↑ → ↓ ← |
| 改錯 | Find the one wrong word, then pick the right correction out of 3. Since 9 Dec: the cursor starts on a random word (never the wrong one), and EVERY question ends on the correct sentence in green (the wrong word only small and crossed out above), so students remember the right form | 50 s | ←→ + A |
| 英文翻翻樂 | Memory Match (10 Dec night, primary-friendly). Pairs of a picture (🐱) and its word (cat); all cards shown for 2–3 s, then turned over; D-pad + A turns a card; a match +10, clear the board +15. Boards of 3 → 4 → 6 pairs (3-letter → 4-letter → longer words, from js/content_kids.js) | 50 s | ↑↓←→ + A |
| 字母尋寶 | Letter Hunt (10 Dec night, primary-friendly). A picture and blanks (🐱 _ _ _); walk on the grid and step on the letters in order (+3 each, word +10 + quick bonus). A wrong letter bumps you back and costs 5. Extra letters are never in the word; every layout is checked so no letter is walled in | 50 s | ↑↓←→ |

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
