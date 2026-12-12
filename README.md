# StreamKit configuration

GitHub Pages serves the files in `public/`. The Twitch and YouTube chat readers share [app.json](public/app.json).

## Releases

The **Publish StreamKit update** workflow in [streamkit](https://github.com/mentegago/streamkit/blob/master/docs/windows-updates.md) verifies a published Windows release and opens a pull request here. Merge the pull request into `master` to deploy it. Check that the build number advances before merging.

The workflow replaces `windows.release`. A value of `null` means no signed release has been published. The app checks the Ed25519 signature over the build number, version, download URL, file size and SHA-256 checksum. Changing any of these fields requires signing the release again. The optional `releaseNotesUrl` opens the release notes.

## Announcements

Edit the announcement fields alongside `windows.release`. They stay in place when the workflow publishes an update.

| Installed build | Message | Optional HTTPS link |
| --- | --- | --- |
| Older | `outOfDateAnnouncement` | `outOfDateAnnouncementUrl` |
| Current | `upToDateAnnouncement` | `upToDateAnnouncementUrl` |
| Newer | `betaAnnouncement` | `betaAnnouncementUrl` |

Set a message to `null` to use the default update or beta text, or hide the current-version announcement. The app displays a **Details** button for an announcement link.

The speech rules in `name-fix.json`, `word-fix.json` and `panci.txt` are independent of releases.
