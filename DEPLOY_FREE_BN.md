# ফ্রি লাইভ লিংক ও ফোনে অ্যাপ হিসেবে ইনস্টল গাইড (০ টাকা)

এই জিপ ফাইলটি একটি **PWA (Progressive Web App)**। এটি সম্পূর্ণ ফ্রিতে **GitHub Pages** অথবা **Cloudflare Pages**-এ হোস্ট করা যায়। কোনো সার্ভার খরচ নেই, আর ইউজাররা ফোনে **Add to Home screen** দিয়ে অ্যাপের মতো ব্যবহার করতে পারবে।

## উপায় ১: GitHub Pages (সবচেয়ে সহজ, ২ মিনিট)
1. মোবাইল ব্রাউজারে [github.com](https://github.com) খুলে একটি ফ্রি অ্যাকাউন্ট তৈরি করুন (অথবা লগইন করুন)।
2. **New repository** চাপুন → নাম দিন যেমন `bangla-cartoon-studio` → **Public** রেখে **Create repository** করুন।
3. **Add file → Upload files** চাপুন → এই ফোল্ডারের সবগুলো ফাইল (`index.html`, `cartoon.js`, `motion-engine.js`, `fx.js`, `catalog-500.js`, `manifest.json`, `sw.js`, `icon.svg`) একসাথে আপলোড করে **Commit changes** দিন।
4. **Settings → Pages** এ যান → **Source: Deploy from a branch** → Branch **`main`** / folder **`/ (root)`** সিলেক্ট করে **Save** দিন।
5. ১–২ মিনিট পর `https://আপনার-ইউজারনেম.github.io/bangla-cartoon-studio/` লিংক তৈরি হয়ে যাবে!

## উপায় ২: Cloudflare Pages (খুব দ্রুত ও আনলিমিটেড ব্যান্ডউইথ)
1. [dash.cloudflare.com](https://dash.cloudflare.com) খুলে **Workers & Pages → Create → Pages → Upload assets** নির্বাচন করুন।
2. এই ফোল্ডারের সবগুলো ফাইল (বা এই `.zip` ফাইলটি) আপলোড করে **Deploy site** চাপুন।
3. সাথে সাথেই `https://your-project.pages.dev` ফ্রি HTTPS লিংক পেয়ে যাবেন।

## ফোনে অ্যাপের মতো ইনস্টল (ইউজারদের জন্য)
- **Android (Chrome):** লিংকটি খুলে উপরের **অ্যাপ ইনস্টল** বাটনে চাপ দিন, অথবা ব্রাউজারের `⋮` মেনু থেকে **Add to Home screen / Install app** চাপুন।
- **iPhone (Safari):** লিংকটি খুলে **Share** আইকনে চাপ দিয়ে **Add to Home Screen** দিন।

## জরুরি নোট
- প্রথমবার খোলার পর ফাইলগুলো ফোনে ক্যাশ হয়ে যায়, তাই পরে **অফলাইনেও** কাজ করবে।
- **ভয়েস সিঙ্ক:** ফ্রি ভার্সনে অডিও আপলোড বা মাইকে রেকর্ড করে ম্যানুয়াল টাইমিং বা `.srt` ফাইল দিয়ে সিঙ্ক করা যায়। (স্বয়ংক্রিয় AI Whisper বা Cloud TTS এর জন্য আলাদা API/সার্ভার লাগে, যা এখানে রাখা হয়নি যেন আপনার ০ টাকা খরচ থাকে।)
- **বড় ভিডিও (৩০ মিনিট পর্যন্ত):** ফোনের RAM বাঁচাতে ২–৩ মিনিট করে পর্ব (Part 1, Part 2...) হিসেবে রেন্ডার করে CapCut/VN-এ জোড়া দিলে সবচেয়ে ভালো ফল পাবেন।
- **ভবিষ্যতে Android APK:** এই লাইভ লিংকটি দিয়েই **PWABuilder.com** থেকে ফ্রিতে Android `.apk` / `.aab` প্যাকেজ তৈরি করা যাবে।
