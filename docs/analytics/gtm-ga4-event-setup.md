# GTM and GA4 event setup

The site pushes these events to `window.dataLayer`; it does not load a separate GA4 script. Configure the tags below in the existing `GTM-WDSBLXQT` container. The GA4 Measurement ID is `G-0ZC29QL143`.

## Add the Google tag

1. In Google Tag Manager, open `GTM-WDSBLXQT` and choose **Tags → New**.
2. Choose **Google tag** and enter `G-0ZC29QL143` as the Tag ID.
3. Set the trigger to **Initialization – All Pages** (or **All Pages** if Initialization is unavailable), then save it as `Google tag – GA4`.
4. Keep one page-view mechanism. The recommended setup is to let the Google tag send the initial page view and let GA4 Enhanced Measurement handle browser history changes. In the GA4 web stream settings, leave **Page changes based on browser history events** enabled. Do not also create a GTM History Change `page_view` tag, a second Google tag, or a separate `gtag.js` integration.

## Create Data Layer Variables

In **Variables → User-Defined Variables → New**, choose **Data Layer Variable** and use **Data Layer Version 2**. Create these variables (variable names can be prefixed `DLV - `):

| Data Layer Variable Name | GTM variable name |
| --- | --- |
| `source_location` | `DLV - source_location` |
| `file_type` | `DLV - file_type` |
| `link_url` | `DLV - link_url` |
| `project_name` | `DLV - project_name` |
| `project_category` | `DLV - project_category` |
| `contact_method` | `DLV - contact_method` |
| `form_type` | `DLV - form_type` |
| `submission_status` | `DLV - submission_status` |
| `platform` | `DLV - platform` |

Under **Variables → Configure**, enable built-in **Page URL**, **Page Path**, **Click URL**, **Click Text**, and **Event**. Use these for trigger filters and debugging only. Do not map Click Text or Page URL into these event tags; those values can contain user-entered or personal information.

## Add event triggers and GA4 event tags

For each row, create a **Trigger → Custom Event** with the exact event name. Then create a **Google Analytics: GA4 Event** tag, select the existing Google tag as its configuration tag (or enter `G-0ZC29QL143` if the UI requests a Measurement ID), set the event name to the same exact name, and add only the listed event parameters. Attach the matching custom-event trigger.

| Custom event / GA4 event name | Event parameters |
| --- | --- |
| `resume_download` | `file_type` → `DLV - file_type`; `source_location` → `DLV - source_location` |
| `github_click` | `link_url` → `DLV - link_url`; `source_location` → `DLV - source_location` |
| `linkedin_click` | `source_location` → `DLV - source_location` |
| `project_view` | `project_name` → `DLV - project_name`; `project_category` → `DLV - project_category`; `source_location` → `DLV - source_location` |
| `contact_click` | `contact_method` → `DLV - contact_method`; `source_location` → `DLV - source_location` |
| `contact_submit` | `form_type` → `DLV - form_type`; `submission_status` → `DLV - submission_status` |
| `social_link_click` | `platform` → `DLV - platform`; `source_location` → `DLV - source_location` |

Do not add parameters for form fields, email addresses, phone numbers, names, message text, or the full page URL. The application intentionally does not put those values in these event payloads.

## Preview, test, and publish

1. Click **Preview** in GTM and connect Tag Assistant to the deployed site or a local site with GTM enabled.
2. Exercise each real interaction: open either resume link; click GitHub, LinkedIn, X, and other social links; open a project detail; click a contact/email link; and submit the contact form successfully. A failed or rate-limited form submission must not produce `contact_submit`.
3. In Tag Assistant, confirm one matching custom event and one corresponding GA4 event tag per interaction. Check that `contact_submit` appears only after a successful response and contains only `form_type=contact_page` and `submission_status=success`.
4. In GA4 **DebugView** (and later Realtime), confirm the event names and parameters. Avoid testing by replaying the same click through multiple overlapping click triggers; use only the Custom Event triggers above.
5. In GA4 **Admin → Events**, mark `contact_submit` and `resume_download` as key events. Keep `github_click`, `linkedin_click`, `project_view`, `contact_click`, and `social_link_click` as engagement events.
6. After Tag Assistant and DebugView look correct, submit and publish the GTM container version. Dashboard configuration and publication must be completed by someone with access to the GTM account; this repository change does not publish container tags.
