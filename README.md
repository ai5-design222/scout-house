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

The local Shop Desk can read eBay order summaries, load your seller policies and locations, and prepare unpublished listing offers. It uses eBay’s sign-in and permission screen; your seller password is never entered into Scout House. Set the Production RuName’s Privacy Policy URL to `https://ai5-design222.github.io/scout-house/privacy.html` and accepted/declined URLs to `https://ai5-design222.github.io/scout-house/ebay-oauth-callback.html`, then approve the requested order and inventory access on eBay. A draft goes live only after you review it and confirm publication. This does not buy supplier stock, message anyone, or fulfil orders. Authorization and app keys are held in memory and clear when the local app stops. Full setup steps are in `Scout_House_Setup.txt` in the project folder.

Vinted and Depop do not provide open background access for arbitrary accounts, so matching searches open on those services rather than being scraped. The other sites are comparison links, not autonomous APIs. Current asking prices are not sold comps or promised profits. Check the exact item, condition, postage, fees and sold history before buying.

The stock area stores a private browser-side list and exports CSV. Seller-side order monitoring and offer drafting require eBay seller authorization. The app does not connect to a wholesaler stock feed, automatically buy supplier stock, or fulfil orders.

No API keys or credentials belong in this repository.

