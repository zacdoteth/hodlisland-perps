# hodl island · perps on the dock

Solana "Perps and Prediction Markets" hackathon, 4 to 8 December 2026. Main track.

**In one line.** Most people learn what 20x means by getting liquidated. Here you see it before you press anything: you hang from your own balloon at what your trade is worth, and the shark waits exactly where you would be liquidated, closer with every stroke of leverage. Learn on play money; trade real USDC on Phoenix from your own wallet when you are ready.

Live: **https://hodlisland.com/perps** (play money: nothing is bought, nothing is owed). Real money, on trial: **https://hodlisland.com/perps?real=1** (USDC on Phoenix, every transaction signed in the player's own Solflare or Phantom).

| | |
|---|---|
| ![The perps sea: every Phoenix market is an island](docs/1-the-perps-sea.jpg) | ![The desk: you at the pump, the order in three figures](docs/2-the-desk.jpg) |
| Every Phoenix market is an island. Your markets stand on the right with their prices; LONG and SHORT where BUY and SELL stand | LONG brings the camera in on you at the pump. The order is three figures: what you put in, the leverage with the size it makes, and where the shark waits |
| ![A line out: you on your balloon, the coin above, the safety net, the shark below](docs/3-the-line.jpg) | ![Managing the line: ADD sinks the shark](docs/4-managing-it.jpg) |
| Slide, and you lift off on your own balloon. The gold coin above is your take profit; the net tied to the dock is your stop; the shark waits at your liquidation price | YOUR LINE says what CLOSE would hand back. ADD puts more behind it: the leverage comes down and the shark sinks while you choose. CLOSE takes back 25%, 50%, 75% or all |

| | |
|---|---|
| ![The market's page: today's weather, its week, and the days each leverage would have been liquidated on](docs/6-the-intel.jpg) | ![Real traders hanging on SOL's island, read from the chain and from Phoenix](docs/7-who-is-in-the-water.jpg) |
| The market's page leads with the weather (how hard today has swung against a usual day, the wind of who is taking, the last seven days) and a calendar that answers a beginner's one question about leverage: on how many of the last thirty days would 25x, 20x, 10x, 5x or 3x have been liquidated. Facts from Phoenix's own daily bars, never a forecast | Every island has people on it. Phoenix's public fills name no trader, but each fill is a transaction and a transaction says who signed it: the office reads who signed the biggest recent orders (Helius RPC) and what each still holds (Phoenix), and the page hangs them on their own balloons at their true multiples. A short rises as the price falls; whoever is under water wears a snorkel. Tap one for their side, leverage, size, entry and liquidation price |

![A laptop's window: the desk in the corner where LONG and SHORT are pressed](docs/5-a-laptop.jpg)

## Against the judging question: could this be a real product that people will actually use?

**A real user and a real problem.** Our player already trades spot coins on a phone and is curious about leverage. The problem is that a perp's risk is a number on an order form. The liquidation price is one row among ten, leverage is a slider that costs nothing to drag, and the first time it means anything is the moment it takes everything. Most people learn what 20x is by being liquidated.

So the risk is a picture, and it is on the glass before anything is pressed:

- **Height is what the position is worth over what you put in.** You hang from your own balloon out over open water: on the water line at break-even, rising as the line makes money and sinking (snorkel on) as it loses. One law for a long and a short. The ruler says the multiple: 1.5x, 1x · break-even, −50%.
- **The shark waits at the liquidation price.** The more leverage, the higher he waits. His mood says how far off he is: asleep, one eye open, or sitting up with his fork inside 5%.
- **Leverage is air.** At the desk you stand at the pump: each press of + is one stroke into your balloon, the balloon is as big as the leverage, and the shark rises with every stroke.
- **Set everything before you trade.** LONG or SHORT shows the whole trade as it will stand: where you will hang, the water line where you get in, and the shark at your liquidation price, rising and waking as you pump the leverage. Your take profit and stop are set right there, by dragging the gold coin and the net, or with a tap: three levels with their prices, or any price you type. They go out with the order; on a real line, in its one signature.
- **The market's intel, in plain words.** Read live from Phoenix's public order book and fills: who has been taking ("sellers ▼ 79% · last 33 min"), how deep the book is ("$2.05M moves it 1%"), and what every long, or every short, closing at once would do to the price ("every long out ▼ 0.2%"). On a thin market that last one is the warning.
- **The last thirty days are on the leverage.** Each stop's mark is a dot while no day of the market's last thirty would have reached the liquidation price from it, and a red bar as tall as the days that would have. The small print says it: "2 of 30 days hit LIQ". It is history and says so, never a forecast.
- **Take profit is a gold coin above you; stop loss is a safety net** strung from the dock between you and the shark. Each is a handle you slide along the ruler to its price; the net cannot be set past the shark. Reach the coin and a handful of coins fly to your purse; sink to the net and it hauls you home to the dock.
- **Funding drifts on the wind.** Gold flecks leave your balloon when your side pays, and drift in when your side is paid. The words say it too: "longs pay 11% a year".
- **Your balloon draws your trade.** Behind you, downwind, a glowing gold ribbon of the heights your line has had since you opened it, from Phoenix's own one-minute mark bars, at their true heights on the ruler: it crosses the water line where you crossed break-even. Time runs on a log clock, so the last minutes sit nearest you and a whole day reaches the ruler. It is the price chart, drawn by you, calm enough to leave up all day.
- **The shark comes and goes with your line.** He swims in as it opens and swims off to sea when it closes, unless he has eaten you.
- **You manage the line where you made it.** YOUR LINE at the caption's foot says what CLOSE would hand back now; CLOSE takes back a quarter, a half, three quarters or all of it; ADD puts more collateral behind it, so the leverage comes down and the shark sinks.
- **The three endings** are written as a cartoon is (the writing, never the blood), and each tells the truth in figures: at the take profit the coin bursts into a handful of coins for your purse and you parachute home; at the stop your balloon gets away, blowing a raspberry, while you hang a beat on nothing, then the net catches you and hauls you to the dock; at the liquidation price you look down into the shark's open mouth, then at us, and he eats you, savours, and spits you onto the planks, then spits back your change: what the rules leave, as coins.
- **The market's own facts** turn in the caption: funding as who pays, a usual day's swing, the mark against its 20-day average, the 30-day range, RSI (with "stretched" only past 70 or under 30), fills and liquidations in the last five minutes.

**A working end-to-end demo.** In play money, all of it runs on the live site: choose a market, LONG or SHORT, collateral, leverage, TP and SL, slide to cast, watch the line, CLOSE or an ending, the purse paid what the rules hand back.

With real money (`?real=1`) the page connects the player's wallet by Wallet Standard (Solflare first, then Phantom; a browser with no wallet is offered each wallet's own browse link), reads what the wallet holds and what its Phoenix account holds free, and every action is one transaction the office builds and rehearses on mainnet and the wallet signs and sends: deposit, cast, TP and SL (the same handles on the ruler), close, withdraw. The line out is then Phoenix's own position, read back and hung by the same law, never judged by the page, and for a real order the desk shows **Phoenix's own liquidation price** (no ≈) before the signature.

The first real trade through this office, on 4 December, every step signed in the founder's own wallet: $25 deposited; **SOL long 3x, $10 of collateral, 0.44 SOL at $67.05**; Phoenix's own liquidation price $45.31 against our sum's $45.32; TP 80 and SL 50 set; the position closed ($24.81 back of the $25: about eleven cents of price and eight of fees); $10 withdrawn.

**Why it belongs on Solana.** A perp that a phone player can actually trade needs an order book on chain, a wallet they already have, and a fill that lands while they are still looking. Phoenix gives the first: its markets, marks, funding and daily bars are public, and its builders return the instructions for an isolated market order with TP and SL attached, with its own liquidation estimate. Wallet Standard gives the second: the page holds no key and asks the player's own Solflare or Phantom for one signature per action. Solana gives the third: a cast lands in about a second, at fees that do not eat a $10 line. Every transaction is compiled and rehearsed against mainnet before the wallet sees it, through **Helius**.

**Quality of execution.**

- Measured, not guessed: on a phone the water stands on the upper golden line (38.2% down) and the desk's top on the lower (61.8%); every key is a finger's 44 px or more; every part of the line stands within a pixel and a half of its rung on the ruler.
- Held by checks with real presses and against the live venue: [`test/tackle.mjs`](test/tackle.mjs) (the desk, the dial, TP and SL by finger and by mouse, the cast, CLOSE, the wide window's corner), [`test/real.mjs`](test/real.mjs) (the real line with a stand-in wallet and a stand-in office), [`test/line.mjs`](test/line.mjs) (the rules as sums, three positions walked through a real day of SOL bars), [`test/phoenix.mjs`](test/phoenix.mjs) and [`test/line-office.mjs`](test/line-office.mjs) (the office against the live venue and chain: nothing signed or sent), [`test/line-dock.js`](test/line-dock.js) (the picture holds to the rules).
- Honest by rule: a play-money result is never shown as real money, and real is never left unsaid; a figure of ours that estimates the venue's says ≈; nothing rewards how much or how often anyone trades; leverage rests at 3x.

## What was built during the hackathon

hodl island existed before 4 December: every coin an island, every holder hanging from a balloon at price ÷ average buy, coins of five chains, play-money buys, the cast of characters. **None of the perps work below existed before the hackathon.**

- **The perps sea** (`/perps`): every Phoenix market an island (crypto, equities, commodities, FX), its own coin-fish under it, LONG and SHORT where BUY and SELL stand; a big fish's sheet anywhere else in the app carries LONG and SHORT and dips to that market with the desk open.
- **The desk** ([`src/49-tackle.js`](src/49-tackle.js)): side as a lens; the order as three figures in one row (collateral, leverage with the size it makes, the liquidation price); one row of keys for the picked figure (shares of your cash and the calculator, or the leverage pump with the thirty days drawn in); one slider, the slide that casts; a small i with the order in figures. With a line out the same desk manages it: ADD (more collateral, the shark sinks) and CLOSE (25%, 50%, 75% or all).
- **The picture** ([`src/49-angler.js`](src/49-angler.js)): you on your own balloon at what the line is worth over what you put in, the gold coin (TP) and the safety net (SL) as handles on the ruler, the shark who swims in and out and his moods, funding on the wind, the three endings, the frame on the golden line.
- **The rules as sums** ([`src/17-line.js`](src/17-line.js)): height, the liquidation price on Phoenix's published rule (maintenance is half of initial margin), TP, SL, funding, fees each way, what a liquidation leaves; the thirty days and the caption's facts.
- **The office's reading of Phoenix** ([`api/_phoenix.mjs`](api/_phoenix.mjs)): markets, marks, funding, bars, fills; no key; every reading kept two seconds at the edge so visitors share it.
- **The market's intel, drawn** (its sums are in [`src/17-line.js`](src/17-line.js)): today's weather against a usual day at this hour of it, the last seven days' skies, and the calendar of the days each leverage would have been liquidated on, turned from a long to a short with a tap. A report from Phoenix's own daily bars, never a forecast.
- **Who is in the water** ([`api/_phoenix.mjs`](api/_phoenix.mjs), the page's side in [`excerpts/`](excerpts)): who signed the biggest recent orders (asked of the chain through Helius), what each of them still holds (asked of Phoenix), and each one hung on the market's island at their true multiple, with a card: side, leverage, size, entry, liquidation price. The roster is the recent takers who still hold, never everyone.
- **The trade office** ([`api/line.mjs`](api/line.mjs), [`api/_tx.mjs`](api/_tx.mjs)): status, register, deposit, withdraw, cast, aim, close, sent. It builds and rehearses; it never signs or sends (one relay: a new trader's registration, already signed by its owner, passed to Phoenix as its docs describe).
- **The wallet in the page** ([`src/49-phx.js`](src/49-phx.js)): Wallet Standard by hand, the money's own sheet (Play money | Real), the real desk, a real line read back from Phoenix.

## See it in two minutes

1. Open **https://hodlisland.com/perps**. Every island is a Phoenix market; your markets stand on the right, and the + adds more.
2. Press **LONG** (or SHORT). The camera comes in on you at the pump and the desk opens: what you put in, the leverage and the size it makes, and where the shark waits.
3. Tap the **leverage** and pump it with **+**. Your balloon fills a stroke at a time and the shark's price comes nearer. Read the marks: red from the first leverage at which a day of the last thirty would have reached him.
4. **Slide to long.** You lift off on your balloon and the camera draws back: the shark swims in under you.
5. Press **＋ TP** or **＋ SL** on the glass and slide them along the ruler; press **ADD** to sink the shark, or **CLOSE** to take back part or all of it.
6. For real money, open **https://hodlisland.com/perps?real=1** in a browser with Solflare or Phantom, press the purse (it says **play**), choose **Real**, connect, deposit, and cast. A Phoenix account is needed; a wallet without one is sent to phoenix.trade.

## What is in this repository

This is the hackathon's work only. The app's own engine (the world, the cast of characters, their materials and the procedural modelling) is the studio's IP and stays private, so the page cannot be built from this repository; the files here are the perps feature as it runs inside it. Where a file touched the engine (the picture most of all), that part is cut and a note says in words what it does for the trade.

| Path | What it is |
|---|---|
| [`src/17-line.js`](src/17-line.js) | The rules of a line, as pure sums |
| [`src/49-tackle.js`](src/49-tackle.js) | The desk |
| [`src/49-angler.js`](src/49-angler.js) | The picture: a line's state, its labels, the rules it reads and the design notes. Everything that models, shades, poses or moves the scene is cut out and marked: it is the studio's engine |
| [`src/49-phx.js`](src/49-phx.js) | Wallet Standard by hand, and the page's half of a real order |
| [`src/perps.css`](src/perps.css) | The perps sea's part of the page's stylesheet |
| [`api/_phoenix.mjs`](api/_phoenix.mjs) | The office's reading of Phoenix's public data |
| [`api/line.mjs`](api/line.mjs), [`api/_tx.mjs`](api/_tx.mjs) | The trade office: builds and rehearses real orders, never signs or sends |
| [`excerpts/`](excerpts) | The perps doors of the app's one data door and of its office |
| [`test/`](test) | The checks named above, and the workbench the first real trade was made from (`test/line-bench/`) |

## What the page and the office never do

- The page holds no key, and the office signs nothing: every transaction leaves the office with its signature slots empty and is signed and sent by the player's own wallet.
- A transaction that fails its rehearsal on mainnet is not handed to the wallet: the reason is said, in figures.
- Phoenix's terms (§2.2) shut out anyone located in, resident in or a citizen of the United States, Canada or the United Kingdom, and the sanctioned places. Every door that builds answers 451 there. Nothing suggests a way round it.
- A cap while it is on trial: $250 on one line, $1,000 in one deposit or withdrawal.

## Not done yet, said plainly

- TP and SL on a real line from the page are offered (the same handles on the ruler, one signature each) and held by a check with a stand-in wallet and a stand-in office, but have not been signed with real money from the page yet: the first real trade's were set from the workbench. Moving or taking off a trigger on a live line is untested.
- Phoenix has not given this builder onboarding permissions, so a wallet with no Phoenix account is sent to phoenix.trade to make one.
- Real money is on trial behind `?real=1`, not the default.

## Credits

[Phoenix](https://phoenix.trade) is the venue: its public market data, its order builders and its SDK (`@ellipsis-labs/rise`). [Helius](https://helius.dev) is the chain under the trade office: every reading of a wallet and every rehearsal of a transaction goes through its RPC (the hackathon's Developer plan). [Solflare](https://solflare.com) and [Phantom](https://phantom.com) are the wallets, by Wallet Standard. The page is drawn with [three.js](https://threejs.org).
