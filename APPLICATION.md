# Application field map

[Public speedrun talent network entry](https://speedrun-talent-network.com/join/) · checked December 16, 2026

The entries below paraphrase the questions. A fictional applicant used both student branches. The final choice was exercised with networking disabled because it attempts signup immediately. No account was created. The public service may process fields before that point.

| Screen | What the applicant supplies | Observed behavior |
| --- | --- | --- |
| 1 | Contact email | A conventional email address advanced the form. |
| 2 | LinkedIn profile or comparable résumé link | A profile finder and an example were available. An arbitrary example.com CV link left Continue disabled. A fictional LinkedIn-shaped address worked. This demo accepts HTTPS links and never fetches them. |
| 3 | Full name | Text entry. |
| 4 | Considering or already working on founding a company | Either choice led to student status. |
| 5 | Enrolled full time | Yes opens two more questions. No goes to newsletter. |
| 6, students | Expected graduation date | Native date picker with a lower bound of today. |
| 7, students | Acceptable arrangements | Select one or more of internship over a school break, part-time or internship during term, full-time while enrolled, or full-time after graduating. |
| 6 or 8 | Newsletter preference | Both choices are terminal controls. Declining offline produced a signup failure and retry option. In the recipe this choice is manual and only updates the draft. |

The signup UI includes a progress indicator, editable answer history, back and reset controls. The recipe adds voice, a local draft download and an explicit boundary before the proposed continuation. Its progress includes the proposed questions.

## Behind signup

The public sidebar advertises résumé extraction from PDF, DOCX or TXT up to 5 MB, four writing prompts and availability, geography and visa preferences. The authenticated screens, exact wording, validation, ordering and final submission were unavailable.

The recipe substitutes a short, editable background summary. The four practice questions ask for a project, individual contribution and impact, desired next challenge and work to avoid. Separating contribution from project is a design choice. The preference choices are illustrative. No candidate ranking, matching, newsletter integration or write to the network occurs.

To verify parity later, compare against redacted screenshots from an authorized applicant or a staging account. Update the schema in lib/flow.ts and extend the branch tests before removing proposed labels.
