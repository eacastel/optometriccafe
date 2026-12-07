# URL Preservation and Redirects

Updated December 3, 2026. Owner launch approval received; production cutover has not been performed.

Latest candidate check: 177 variants pass on application `532f12b`, including every known record's `p` and `page_id` entry points with UTMs/gclid, slash/AMP aliases and uppercase AMP controls. Evidence: `launch-http-verification-2026-12-03.json`. The original November 9 `migration-http-verification.json` and 84-row `analytics-matrix-verification.json` remain historical baselines; production HTTP/www hosting checks remain pending.

## Preserve

Every published current WordPress page and post keeps its path. The authoritative inventory is `data/migration-inventory.json`: 46 records, including 26 posts. The 45 current sitemap URLs remain indexable; the published `homepage-redesign-no-divi` draft remains `noindex,nofollow` and outside the sitemap.

In particular, **do not consolidate** `/contact-us/`, `/featured-reviews/`, `/optometry-lab-beverly-hills/`, the prescription categories, or any article into the new `/services/`, `/visit/`, or homepage. `/reviews/` already redirects to `/featured-reviews/`; it must not become a duplicate 200 page again.

## Redirect

`data/redirects.json` is the executable map of 37 exact-path rules, with provenance for each rule. `proxy.ts` applies it with HTTP **301**, preserving unrelated query parameters. Slash and no-slash aliases resolve directly to the final trailing-slash destination, without the old Gunnar/computer-glasses chain.

Rules include:

- All 16 enabled Redirection plugin aliases, rechecked read-only against the current WordPress database on December 3.
- Two broken contextual links found in the live articles: `/sports-glasses-sunglasses/` and `/optometry-services-beverly-hills/` now reach their corresponding existing service pages. Both were 404 on the source site.
- Three October gender/children eyeglasses aliases.
- `/reviews/`, `/category/blog/`, and `/preparing-for-eye-exam-beverly-hills/`.
- The three observed AMP article aliases, plus the general server AMP rule.
- `/sitemap_index.xml`, `/page-sitemap.xml`, `/post-sitemap.xml`, and `/wp-sitemap.xml` directly to the new valid `/sitemap.xml`.
- Server patterns: `/index.php/<path>`, `/<path>/amp/`, and `amp`/`noamp` query flags normalize in the same hop. AMP matching remains case-insensitive, consistent with the recovered source rules. Other query parameters survive.
- `/category/blog/page/<number>/` redirects to `/blog/`, matching the existing MU plugin.
- Old `/author/morteza/page/<number>/` archives redirect to the noindex author archive, which now lists all 26 articles without pagination.
- WordPress `?p=<known id>` and `?page_id=<known id>` resolve to their retained pages. `?s=` opens functional site search.
- Seven historical `_wp_old_slug` entries for published pages/posts, recovered from the current database. Six previously missing aliases were added: `/when-should-i-get-my-eyes-checked/`, `/signs-you-may-need-glasses/`, `/the-value-of-gaming-and-computer-glasses/`, `/how-to-increase-the-accuracy-of-your-eye-exam/`, `/beverly-hills-shopping-in-style/`, and `/beverly-hills-eyewear/`. The seventh was already mapped.

The clean `/prescription-glasses/` alias consistently targets the prescription service page, even with UTMs. Analytics observed WordPress sometimes guessing a different article for the query-string variant; this inconsistency is not reproduced.

Direct `/blog/page/2/` remains a 200 page with its own matching canonical and second-page articles, verified on WordPress and the preview. It is not the old `/category/blog/page/2/` alias.

## Canonicals

Keep the existing HTTPS apex domain and trailing slash for content paths. Page canonical, internal navigation, imported contextual links and sitemap agree. Media retain their exact `/wp-content/uploads/...` paths. Static files and XML do not gain trailing slashes. Unknown pages return a genuine 404; there is no blanket homepage redirect.

Vercel must redirect the `www` domain and HTTP requests to the production HTTPS apex domain. This hosting configuration has **not** been changed here.

## Remaining Work

December 3 source comparison found no added, removed or changed WordPress content records. Current Apache/vhost routing, routing MU plugins, all 16 enabled Redirection entries and seven published-record old slugs were inspected read-only. Analytics' retained GSC evidence confirms all 18 URLs with clicks in its August 29-November 26 window are in the 45-URL keep-same matrix.

December 7 Cloudflare access update: the exact account/zone identity, all 13 DNS records, zone settings and empty active Page Rules list were read successfully and saved privately, including exact web-record rollback values. Single Redirect and account-level Bulk Redirect entry points returned **403**, not proof of absent rules. Analytics is coordinating the specific missing read permissions or an applicable-rule export. Evidence: `launch-access-verification-2026-12-07.json`. No DNS, settings or production-domain changes were made.

After the missing-rule reconciliation and fresh source/backup checks, configure and verify the production apex/www HTTPS behavior, rerun the HTTP audit on the production hostname, confirm indexability and coordinate the real analytics receipt. Aurora was below its standing free-space reserve on December 7, so the fresh backup/local build cannot proceed until headroom is restored. Keep redirects in place after launch and monitor 404s and landing-page performance.
