# Scout House

Scout House is a static UK resale research site for garments, shoes, vinyl records and cassette tapes, Pokémon cards, and a private Shop Desk.

## Public site

The files in this folder are the GitHub Pages version. Upload them to the repository’s `main` branch and choose **GitHub Actions** under **Settings → Pages**. The included workflow publishes the static site after a push. See [GitHub’s Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

The public pages open marketplace search links and save browser-only catalogues. **GitHub Pages does not run background workers.** The Shop Desk links to the local version for automatic searches.

## Run automatic workers locally

1. Use the full Scout House project folder, which includes `ScoutHouseServer.py` and `Start_Scout_House.bat` (these are intentionally not published in this static bundle).
2. Double-click `Start_Scout_House.bat`, then open **Shop Desk**.
3. Add your eBay Developer app ID and secret to the local form. They stay in the local server’s memory and clear when it stops; never add them to GitHub.
4. Set your search terms, cost targets and scan interval. Tick **Keep workers running** and save.

The local server checks eBay UK active listings concurrently, estimates costs from your inputs, stores scan history on the computer and repeats at the chosen interval while the server is running. Keep the computer on and online. eBay app registration is free, but production Browse API access can require approval. The Shop Desk includes a key setup link.

The local Shop Desk also has an optional read-only eBay seller connection for recent order summaries. It uses eBay’s own sign-in and permission screen; the seller password is never entered into Scout House. Set the Production RuName’s accepted and declined URLs to `https://ai5-design222.github.io/scout-house/ebay-oauth-callback.html`, then approve order access on eBay. This connection does not create or publish listings, buy supplier stock, message anyone, or fulfil orders. Its authorization is held in memory and must be renewed after the local app stops. Full setup steps are in `Scout_House_Setup.txt` in the project folder.

Vinted and Depop do not provide open background access for arbitrary accounts, so matching searches open on those services rather than being scraped. The other sites are comparison links, not autonomous APIs. Current asking prices are not sold comps or promised profits. Check the exact item, condition, postage, fees and sold history before buying.

The stock area stores a private browser-side list, creates editable listing drafts and exports CSV. It does not process payments or auto-publish listings. Live payments, orders and cross-posting require seller accounts, platform access and a separate commerce setup.

No API keys or credentials belong in this repository.

