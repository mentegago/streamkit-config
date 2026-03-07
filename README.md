# StreamKit Config — Public API

This repo contains JSON files consumed by the StreamKit app to check for updates and display announcements.

## `public/app-ttv.json`

Provides per-platform update metadata for the StreamKit TTV app.

### Top-level structure

```json
{
  "windows": { ... }
}
```

Each key is a **platform identifier** (e.g., `windows`). Additional platforms (e.g., `mac`, `linux`) can be added as new keys with the same shape.

---

### Platform object

| Field | Type | Description |
|---|---|---|
| `latestBuildNumber` | `number` | The canonical latest build number. Used to determine the app's update status (see below). |
| `latestVersion` | `string` | Human-readable version string (e.g., `"0.10.1"`). |
| `outOfDateAnnouncement` | `string \| null` | Announcement message shown when the app is **out of date**. `null` = use default out-of-date message. |
| `upToDateAnnouncement` | `string \| null` | Announcement message shown when the app is **upToDate**. `null` = show no message. |
| `betaAnnouncement` | `string \| null` | Announcement message shown when the app is a **beta** build. `null` = use default beta/test version message. |
| `outOfDateAnnouncementUrl` | `string \| null` | URL for the out-of-date announcement (see button behavior below). |
| `upToDateAnnouncementUrl` | `string \| null` | URL for the upToDate announcement (see button behavior below). |
| `betaAnnouncementUrl` | `string \| null` | URL for the beta announcement (see button behavior below). |
| `downloadUrl` | `string` | Direct download URL for the latest release installer. |
| `md5` | `string` | MD5 checksum of the installer at `downloadUrl`. |

---

### Update status logic

The app compares its own **build number** against `latestBuildNumber` to determine its status:

| Status | Condition | Announcement field used |
|---|---|---|
| `upToDate` | app build number **equals** `latestBuildNumber` | `upToDateAnnouncement` / `upToDateAnnouncementUrl` |
| `outOfDate` | app build number **less than** `latestBuildNumber` | `outOfDateAnnouncement` / `outOfDateAnnouncementUrl` |
| `beta` | app build number **greater than** `latestBuildNumber` | `betaAnnouncement` / `betaAnnouncementUrl` |

---

### Announcement & button behavior

**Message:** `null` shows no message for `upToDate`; for `outOfDate`/`beta`, `null` falls back to a default message.

**Button** (for `outOfDate`/`beta`):
- `*AnnouncementUrl` is set → "Details" button linking to that URL
- `*AnnouncementUrl` is `null`, `downloadUrl` is set → "Update" / "Downgrade" button linking to `downloadUrl`
- Both are `null` → no button

**Button** (for `upToDate`): shown only if both `upToDateAnnouncement` and `upToDateAnnouncementUrl` are set → "Details" button; otherwise no button.
