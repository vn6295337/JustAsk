# How to Install JustAsk

**JustAsk v1.0.0** - Intelligent LLM Query Router for Android

---

## Requirements

- **Android Version:** 8.0 or higher
- **Storage:** 50 MB free space
- **RAM:** 2 GB recommended
- **Internet:** Required (for queries, offline queueing available)

---

## Installation Steps

> No release exists yet (checked 2026-12-03), and the app is not distributed. These steps describe the planned install.

### Step 1: Download APK

1. Visit GitHub Releases:
   ```
   https://github.com/vn6295337/JustAsk/releases
   ```

2. Find latest release (e.g., **v1.0.0**)

3. Download APK file:
   ```
   justask-v1.0.0.apk
   ```

### Step 2: Enable Unknown Sources

**Android Settings:**

1. Open **Settings** app
2. Navigate to **Security** (or **Apps & notifications** on some devices)
3. Find **Unknown Sources** or **Install from Unknown Sources**
4. Toggle **ON** to allow installation from sources other than Play Store

**Note:** This is a one-time setup. You only need to do this once.

### Step 3: Install APK

1. Open **Files** app or **Downloads** folder
2. Locate `justask-v1.0.0.apk`
3. Tap the APK file
4. Tap **"Install"** when prompted
5. Wait for installation (usually <10 seconds)
6. Tap **"Done"** or **"Open"**

### Step 4: Grant Permissions

When app launches for the first time:
- [ ] Grant **Internet** permission (required for LLM queries)
- [ ] Grant **Network State** permission (for offline detection)

### Step 5: Launch App

1. Find **"JustAsk"** in your app drawer
2. Tap to launch
3. Confirm you are 18 or older (age gate, first launch only)
4. App initializes database (first launch ~2 seconds)
5. Ready to use!

**Region:** the API refuses requests from the EU, EEA, UK and Switzerland (HTTP 451), so the app does not work there.

---

## First Use

### Sending Your First Query

1. Input a question in the search box
2. Tap the **Send button** (blue circle with arrow icon)
3. Wait for response (3-10 seconds on first query)
4. Response displays with:
   - **Model Used:** Which LLM provided the answer
   - **Category:** How the query was classified
   - **Response Time:** How long it took to get the answer

### Example Queries to Try

- **News:** "What's in the news today?"
- **General Knowledge:** "What is artificial intelligence?"
- **Creative:** "Write a short poem about technology"

### Understanding Response Metadata

Each response shows:
- **Model:** The provider used (`llm_used`: gemini, groq or openrouter); the API also returns the model in `model_name`
- **Category:** Financial Analysis, Creative, Business News or General Knowledge (shown for information; it does not choose the model)
- **Time:** Response time in seconds

Example:
```
Model: groq
Category: business_news
Time: 4.2s
```

---

## Features

### Online Queries
- Query multiple LLM providers (Gemini, Groq, OpenRouter)
- Models tried in ranked order (from the registry's model ranking)
- Response time tracking
- Auto-failover if provider is unavailable

### Offline Support
- Write queries while offline
- Queries save locally
- Auto-sync when online
- See "Query saved. Will sync when connection is restored." and a "Queued" badge

### Response Caching
- Repeated queries cached locally (7 days); case and extra spaces are ignored
- Never cached: time-sensitive questions (today, latest, news, price, stock, weather and similar words) and news or financial answers
- Instant responses for cached queries
- "Cached" badge shown
- Up to 50 MB cache size

### Privacy
- Questions are sent through the JustAsk server to Google (Gemini), Groq or OpenRouter to be answered. Google may use them to improve its products, and Google staff may read them; other providers may keep them for a limited time (in-app privacy text, `src/legal/privacyText.js`)
- The JustAsk server does not save questions or answers
- Chat history and cache are stored only on the device (SQLite); chat history stays until you clear it in Settings
- **No tracking or analytics**
- **No API keys exposed**

---

## Troubleshooting

### Issue: "Cannot install. Unknown sources not enabled"

**Solution:**
1. Go to Settings → Security
2. Enable "Unknown Sources"
3. Return to Downloads folder
4. Try installing APK again

---

### Issue: "App crashes immediately after launch"

**Solution:**
1. Uninstall app: Long-press JustAsk → Uninstall
2. Restart phone
3. Ensure Android 8.0 or higher: Settings → About → Android Version
4. Ensure 50+ MB free storage: Settings → Storage
5. Download and install fresh APK

---

### Issue: "Cannot connect to backend / Network error"

**Solution:**
1. Check internet connection (WiFi or mobile data)
2. Verify connection is active (try opening browser)
3. Backend may be waking up on first request (Render free tier)
4. Wait 10-15 seconds for first response
5. Subsequent queries should be faster

---

### Issue: "Query sent but no response (stuck loading)"

**Solution:**
1. Check internet still connected
2. Wait up to 10 seconds (network latency)
3. If still loading after 10s:
   - Close app (Settings → Apps → JustAsk → Force Stop)
   - Reopen app
   - Try again
4. If persistent: All LLM providers may be rate-limited, try again in 1 minute

---

### Issue: "Offline query not syncing when online"

**Solution:**
1. Ensure device is actually online (WiFi or mobile data)
2. Close and reopen app (triggers sync)
3. Check Sync Status:
   - Badge showing "Will sync when online" means pending
   - Sync happens automatically in background (may take 5-30 seconds)
4. If manual sync needed: Restart app

---

### Issue: "Not enough storage"

**Solution:**
1. Free up at least 50 MB space
2. Delete unnecessary apps or files
3. Clear cache: Settings → Apps → JustAsk → Storage → Clear Cache
4. Try installing again

---

## Uninstallation

To remove JustAsk:

1. Long-press JustAsk icon in app drawer
2. Tap **"Uninstall"**
3. Confirm deletion
4. All local data deleted (offline queue, cache, settings)

---

## Settings / Info Screen

Tap the **Settings tab** (bottom right) to:
- View app version
- See cache size
- Access clear cache option (future release)
- View privacy statement

---

## Data Privacy

### What JustAsk Does NOT Do
- Never stores queries on the JustAsk server (the AI provider that answers may keep them; see Privacy above)
- Never sends data to tracking services
- Never exposes API keys
- Never requires login or account
- Never sells or shares data

### What JustAsk DOES Do
- Stores chat history locally on device (SQLite) until you clear it in Settings
- Caches responses (7 days, auto-expire)
- Syncs offline queries to backend for processing
- Deletes data when app is uninstalled

---

## Performance Tips

### For Faster Responses
1. **Use WiFi** - More stable than mobile data
2. **Close other apps** - Frees up memory
3. **Re-use queries** - Cached responses are instant
4. **Be specific** - Better queries get faster, better responses

### Cache Management
- Repeated queries cached automatically
- 7-day expiration (after 7 days, query again)
- Up to 50 MB total cache size
- Older entries deleted when limit exceeded
- Clear cache in Settings if needed

---

## Advanced Usage

### Offline Mode

When offline:
1. Input query normally
2. Tap Send
3. Query saves to local queue
4. Message: "No internet connection. Query will be saved and synced when online."
5. Badge shows: "Query saved. Will sync when online."
6. When online: Query automatically syncs
7. Response appears once backend processes it

### Batch Offline

You can queue multiple queries offline:
1. Disable internet (Airplane Mode)
2. Input 5+ different queries
3. Each saves locally
4. Enable internet
5. All queries sync in background
6. Responses appear as they're processed

### Using Different Query Types

The category is shown with each answer. It does not choose the model; every query uses the same ranked model list.

**Financial Analysis** (checked first)
- Keywords include "stock", "investment", "portfolio", "market", "earnings"
- Example: "How do I read a company's earnings report?"

**Creative**
- Keywords include "poem", "story", "creative", "compose", "fiction"
- Example: "Write a story about programming"

**Business News**
- Keywords include "news", "latest", "today", "current", "breaking"
- Example: "What's in the news today?"

**General Knowledge**
- Everything else
- Example: "What is quantum computing?"

---

## Support & Feedback

### Report Issues

Found a bug? Want to request a feature?

GitHub Issues: https://github.com/vn6295337/JustAsk/issues

Include:
- Android version
- Query that caused issue
- Error message (if any)
- Steps to reproduce

### Source Code

Open source project: https://github.com/vn6295337/justask

---

## What's Next

### Planned Features (Phase 2)
- iOS app
- F-Droid distribution
- CLI mode (terminal interface)
- Web interface
- Custom categories
- Export query history

### Feedback Welcome

Your feedback shapes the future of JustAsk. Please share:
- Feature requests
- Bug reports
- Usage feedback
- Improvement ideas

---

## License

JustAsk is open source. See LICENSE file for details.

---

## FAQ

### Q: Is my data private?
**A:** Chat history and cache stay on your device, and there is no tracking or analytics. Your questions are sent to an AI provider to be answered, and that provider may keep them; Google staff may read questions sent to Gemini. Do not type personal information.

### Q: Do I need to create an account?
**A:** No account needed. Just download and use.

### Q: What if backend is down?
**A:** If the backend cannot be reached at all (network error), queries queue locally and sync later. If it answers with an error (4xx or 5xx), the error is shown and the query is not queued.

### Q: Why is first response slow?
**A:** Backend deployed on free tier (Render). First request wakes up backend (about a minute). The app shows "Waiting for the server to wake up… (m:ss)" and waits up to 90 s.

### Q: Can I use JustAsk without internet?
**A:** Yes, offline mode saves queries. They sync when you're online again.

### Q: Is this app free?
**A:** Yes, completely free. Backend uses free tier LLM APIs with rate limits.

### Q: Why no app store?
**A:** Direct APK distribution avoids app store review process and fees. Simple to update.

---

## Quick Start Checklist

- [ ] Android 8.0+ device
- [ ] Enable Unknown Sources
- [ ] Download APK
- [ ] Install APK
- [ ] Grant permissions
- [ ] Launch JustAsk
- [ ] Send first query
- [ ] Try offline mode
- [ ] Enable caching

**You're all set! Start asking questions!**
