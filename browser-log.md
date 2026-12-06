# Browser log — Devpost submission, 2026-12-06

One entry per browser step: where the page is, what it asks, what was already done. Written
after reading the page, not before.

## Registration
- Page: `cognizant-agenticweb.devpost.com/register` — "Register", "Please respect our community guidelines."
- Asks: teammates (radio), who told you (radio), eligibility checkbox, Official Rules + Devpost ToS checkbox, Register button.
- Done before: not registered (the overview still showed "Join hackathon").
- Result after clicking Register: "Thanks for registering!" and the page moved to `devpost.com/submit-to/32026-.../manage/submissions`. Eligibility ticked from `owner/eligibility.md` (individual, Israel, 35, not a sponsor employee).

## Manage submissions
- Page: `devpost.com/submit-to/32026-open-agentic-web-challenge/manage/submissions` — "Start a project to begin your submission".
- Asks: Start project / Create project / Import from portfolio.
- Done: registered; nothing submitted.
- Result: "Create project" opened a draft, `.../manage/submissions/1337317/project-overview`, "Untitled DRAFT 1/5 steps done".

## Project overview (step 1)
- Page: `.../1337317/project-overview` — fields Project name (60 chars), Elevator pitch (200 chars), thumbnail, Save & continue.
- Asks: name, tagline, thumbnail.
- Done: draft exists, empty.
- Result: filled "Replay Receipt" (14 chars) and the 161-char pitch, thumbnail `screenshot-1-verified.png`; Save & continue moved to `.../1337317-replay-receipt/project_details/edit`, "2/5 steps done".

## Project details (step 2)
- Page: `.../1337317-replay-receipt/project_details/edit` — "About the project" (markdown), "Built with" (tags), "Try it out" links, "Image gallery", "Video demo link".
- Asks: the story, tags, website + repo URL, gallery images, video URL.
- Done: overview saved.
- Result: story 4,090 chars from `devpost.md`; tags "html, css, javascript, canvas, nsdeploy, neuro-san, json-schema, rust, github-pages"; two URLs (site and repo, added with "ADD ANOTHER LINK"); 4 gallery images; video `https://youtu.be/2T-EfndJsN4`. Save & continue → `.../additional-info/edit`, "3/5 steps done".

## Additional info (step 3)
- Page: `.../additional-info/edit` — "For judges and organizers".
- Asks: "URL to your (public) open agentic web site" (required), "Screenshot of your website" (required file), optional tools URL and description, optional zip.
- Done: details saved.
- Result: site URL, `screenshot-2-refused.png` uploaded, tools URL `receipt.js` and its 693-char description. Save & continue → `.../finalization`, "4/5 steps done".

## Finalization (step 4)
- Page: `.../finalization` — "After submitting, you can still edit your project until the submission deadline." Reminder: working demo URL, public video up to 2 minutes, and a description of how the project follows the open agentic web specifications. Terms checkbox, "Submit project", "Cancel".
- Asks: one terms checkbox and the submit button.
- Done: 4/5 steps; draft summary shows "Replay Receipt" and the pitch, teammate Сова Злая.
- Check before submitting: opened the public preview `devpost.com/software/replay-receipt` and re-read it — story renders, Built With lists 9 tags, "Try it out" has maximkone.github.io and the GitHub repo, the YouTube embed `2T-EfndJsN4` is present, 10 production images.
- Result: SUBMITTED. The page returned to the public project page with the banner "Project submitted! Continue to edit your project until the hackathon deadline: January 11, 2027 at 11:00am EST." The manage page then listed "Edit project / SUBMITTED / Replay Receipt". The shared driver's tab was closed with `node tools/browser-mcp.mjs cdp done` (2 closed, the owner's YouTube tab kept).

## After submitting
- Checked the public project page again: story, 9 Built With tags, both "Try it out" links, the YouTube embed `2T-EfndJsN4`, and 10 production images.
- Nothing is left to fill. The entry can still be edited until 2027-01-11 16:00 UTC.
