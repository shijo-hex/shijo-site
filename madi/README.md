# MADI® — 404: Block Breaker

Five campaign stages, three optional secret stages, synthesized music and local scores.

## Run

Open `madi/madi.html` from the repository root, or run

```sh
python -m http.server 8000
```

Visit http://localhost:8000/madi/madi.html. Use mouse, A/D or arrow keys to move, Space or click to launch. On touch screens drag horizontally and tap to launch. P pauses, R opens restart, Shift+M toggles sound and F toggles fullscreen where supported.

## Developer override

Type `madi` on a keyboard during the game or menu. On touch devices, tap the MADI title or header logo three times quickly and enter `madi` in the system input dialog. The override lasts for the current page session. It doubles ball speed, automatically rebounds missed balls and unlocks the three secret stages. This is a hidden Easter egg, not a security mechanism.

## Bonus access

Clear campaign level 5 to see the ₹50 support QR and UPI link. Enter `50` in the access field to unlock the three bonus stages on this browser. The bonus stages always have double speed and automatic ball recovery. Secret stage progression is saved locally.

The QR encodes `upi://pay?pa=shijosylan%40oksbi&pn=Shijo%20Sylan&am=50&cu=INR`. Confirm the recipient and amount in your UPI app before paying. The static code is an honor-system unlock and does not verify payment. Real payment-gated access requires a payment provider and server-side verification.

Normal play loses a life when the last ball misses the paddle and exits the arena. The bottom recovery barrier only appears in developer and bonus modes.

## Audio

Original synthesized melodies play during gameplay, on an early game over, on a personal best and on regular results. An early loss means all lives are lost within ten seconds of active play. If it also sets a personal best, the record melody follows the early-loss melody. Browsers require a user interaction before audio can start. Sound settings are stored locally.

## Build and test

```sh
python madi/src/build.py
cd madi
node tests/run.cjs
```

The build embeds the font and QR in the standalone HTML. Edit files in `madi/src` and rebuild after changes. Music is synthesized using Web Audio. The test suite checks the 8 playable layouts, campaign completion, bonus behavior, override physics and lives in portrait and landscape logical sizes.

No deployment or push is included.

Use the .5×, 1× and 2× buttons during play to adjust ball speed. The setting is saved locally. Secret modes apply their existing 2× multiplier on top of the selected speed.
