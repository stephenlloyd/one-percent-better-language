# Release 1.1.0 (build 2)

1% Better Language is prepared for store submission. Version 1.1.0, iOS build 2, Android versionCode 2.

## Built here

- Signed Android App Bundle: `android/app/build/outputs/bundle/release/app-release.aab`, signed with the existing upload key. The bundle ships the 64 Sounds clips and the current lesson data.
- iOS project: `ios/1Better.xcodeproj`, bundle id `com.onepercentbetter.language`, version 1.1.0, build 2. Archive it on a Mac after `pod install` in `ios/`. This Linux environment cannot produce the `.ipa`.
- Store copy: `store/metadata/` for en-GB, pt-PT, es-ES, fr-FR, ja-JP, it-IT, and de-DE.
- Store screenshots and the Play feature graphic are in the launch artifacts.

## Privacy and support

These pages are in `docs/` and are ready for GitHub Pages from the `/docs` folder on `main`:

- Privacy: https://stephenlloyd.github.io/one-percent-better-language/privacy.html
- Support: https://stephenlloyd.github.io/one-percent-better-language/support.html

They are not live until the private GitHub repository exists and Pages is enabled for `docs/`.

## Remaining store steps

1. Create the private GitHub repository `stephenlloyd/one-percent-better-language` on Stephen Lloyd's personal account, push `main`, and enable GitHub Pages from `/docs`.
2. Google Play closed test for app `4975167288999907309`: recruit 12 testers and keep the closed test running for 14 days. Use the Testers Community credit for this.
3. Create the lifetime in-app product in App Store Connect for app `6852468598` and in Play Console for app `4975167288999907309`.
   - Product id: `onepercentbetter_lifetime_unlock`
   - RevenueCat project: `proj96bb6526`
   - Entitlement: `lifetime_unlock`
   - Offering: `default`
   - Prices: £15.99, €17.99, $16.99
   - Type: non-consumable lifetime unlock, not a subscription
4. Paste the privacy policy URL and support URL into both store listings.
5. Complete the Play Data safety form: progress stays on the device; microphone and speech recognition are optional and used only for a practice check; purchases are handled by Apple, Google, and RevenueCat; no ads, no account, no sale of personal data.
6. Complete the content rating questionnaires. The app is a language practice tool and is not directed at children under 13.
7. Upload the signed AAB to the Play closed track, and archive plus upload the iOS build from a Mac.
8. After the closed test, submit both stores for review.

## Monetisation already in the app

Every new learner gets 30 days of full access from first launch. After that, one lifetime unlock opens the course. Restore Purchase is on the paywall and in Settings. Progress, words learned, streak, and books started stay visible when the free month ends.
