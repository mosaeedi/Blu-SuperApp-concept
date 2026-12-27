# Blu SuperApp concept

An interactive Persian, right-to-left web prototype built from the [Explorations page in Figma](https://www.figma.com/design/hqUQfjtS1Ww5oLgCo4G1XB/Blue-SuperApp-V1?node-id=0-1). The layout follows the 390 px design canvas. On a phone the app uses the available viewport and the device keyboard. On a larger screen it stays in a phone-sized frame.

## Try it

Use Node.js 24 and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the Network URL printed by Vite on a phone connected to the same Wi-Fi. Enter any example phone number and use **111111** as the verification code. Tap تأیید و ورود and then ورود به بلو. The code expires after 45 seconds. Tap ارسال مجدد کد to restart the timer. English, Persian and Arabic numerals work. The prototype sends no SMS and uses no banking or AI service. Use fictional information only. Anyone using the same browser and number can reopen that demo account.

* Open the monthly gold introduction to see the guide and try the assistant. Choose **بعداً می‌خونم** to leave it unread. Revisit all six announcements in **پروفایل → پیام‌های بلو**. The notification setting controls popups and leaves message history available.
* Swipe the home story to see the cheque reminder. Tap the gift for BluClub or the avatar for settings and plans.
* A new demo account starts on Basic. Go to **پروفایل → مدیریت اشتراک** to try Plus or Pro. Confirm the simulated payment and tap **تمام** to see the updated badge and active plan. Monthly and annual Pro share the same badge. Each phone number keeps its own plan.
* Switch bank cards in the wallet, transfer money, pay a bill and open the new receipt. The two balances change independently.
* Try a shop search, open a product and confirm a simulated purchase. Filter activity by category or bank.
* Open the floating assistant. The **+** button offers conversation starters and transaction attachments. Try these messages and follow the suggested actions.

| Message | What to try |
| --- | --- |
| این ماه بیشتر کجا خرج کردم؟ | Review spending, ask about cafés and save a budget. |
| سفارش هدفونم کجاست؟ | Check delivery, contact the simulated merchant or request cancellation. |
| صندوق طلا و درآمد ثابت چه فرقی دارن؟ | Compare funds, switch between the 25M and 50M rial examples and review the fee before confirming. |
| هر ماه ۱۵ میلیون تومان طلا بخر | Review or revise the monthly plan. Manage it under پرداخت خودکار in Wallet. |
| کدوم پیشنهاد برگشت پول بیشتری داره؟ | Compare offers and open the product cards. |

## Change the demo

Edit [src/data.json](src/data.json) to set the starting profile, account balances, activity, cheque, order, spending, fund values, prices, subscription plans and rewards. The development server reloads changes. For a static build, run `npm run build` again.

* Put up to three campaigns in `clubStories` in playback order. Add each image and square cover as `public/stories/<image>.webp` and `public/stories/<image>-cover.webp`. Set `reward` to an existing reward icon key or `null` for the first bill bonus. Use a fresh ID for a new campaign. The gift always opens BluClub. The adjacent button starts on the first unseen story or the first story if all are seen. Covers rotate every 3.2 seconds with soft focus. Tapping opens the visible story. Only opening a story marks it seen. A single cover or reduced motion keeps the preview still. Set the list to `[]` to hide the story button and the replay row.
* The `announcements` list supplies inbox content in display order. Give each campaign a unique ID. The first popup configured for a tab is its featured message. Read and dismissal states are saved separately by ID for each demo account. Set one detail action per item using `question`, `store`, `plan`, or `options`. The app uses example offers and local state without sending push notifications.
* All monetary fields are in **rials** except `plans.*.price`, which is in **tomans**. Positive transaction amounts are credits. The seeded balances already include the example history.
* Keep the Blu and Mellat accounts at indices 0 and 1. Preserve the seed fund and reward ordering and one transaction with `order: true` for the headphone journey. Use icon names from [src/art.json](src/art.json).
* The active login is scoped to the tab. Changes are saved per number in browser local storage. To see fresh starting values, use a different number or choose **پروفایل → بازنشانی داده‌های نمایشی**. Increment `version` to start a new set of accounts without deleting previous data.
* [src/model.ts](src/model.ts) handles account snapshots, balance checks and receipts. [src/assistant.ts](src/assistant.ts) contains the local intent and follow-up rules. [src/chat.tsx](src/chat.tsx) renders responses and conversation history.
* Fund orders stay pending. Schedules, rewards, support, delivery, notifications and payments are demonstration states. There are no background jobs or real orders. Dictation is optional and requires browser support for on-device Persian recognition.

## Assets and validation

The original artwork and icons are under [design/figma](design/figma). The build uses Sharp to produce mobile-sized WebP files and copies SVGs locally. Run `npm run assets` to regenerate the output in `public/art`. No Figma access or temporary download links are required. The typography uses IRANYekanX where locally available and bundles Vazirmatn as a Persian fallback.

```sh
npm run build
npm run preview
npm test
```

The build produces a static `dist/` directory with relative asset paths. Serve it over HTTP. The Playwright suite builds the app and runs against a separate preview server. It uses installed Chrome by default. To use Playwright Chromium instead, run `npx playwright install chromium` and `BLU_BROWSER=chromium npm test`. For visual review, start the dev server on port 5187 and run `node scripts/preview.mjs` to capture the primary screens in `test-results/visual/`.
