---
title: Nightly builds
description: Preview the latest changes to Strapcn, compare a fix with the published release, and report problems with a nightly build.
---

[nightly.strapcn.com](https://nightly.strapcn.com/) lets developers, maintainers and contributors try changes before a release. Each push to [`main`](https://github.com/strapcn/ui/commits/main/) starts a build. The preview shows the latest successful deployment.

:::caution[Do not use nightly in production]
Components can change between commits. Links to nightly CSS, JavaScript and ZIP files can stop working after the next deployment. For a live site, [install a published release](https://strapcn.com/guide/installation/) and pin its exact version.
:::

## Compare a change

1. Open the example on [strapcn.com](https://strapcn.com/) to see how the published release behaves.
2. Open the version menu next to the logo and choose **View nightly preview**. On mobile, open the navigation menu.
3. Find the same example and repeat your test. Choose **View latest release** to return to the published site.

To test in a local project, download the ZIP from the nightly site. Keep the HTML, CSS and JavaScript from that build together. Nightly builds are not published to npm.

## Report a problem

Choose **Report issue** beside the page title on nightly. The form includes the preview URL. Add the build ID from the Nightly menu, your browser, the steps to reproduce the problem, and what you expected to happen. Mention whether you saw the same behavior in the published release.
