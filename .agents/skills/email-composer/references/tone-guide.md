# Tone & Context Guide

Reference for adapting the `email-composer` skill to different audiences.

---

## 1. Direct & Professional (Default)
**Audience:** Internal peers, routine external contacts.
**Goal:** Transmit information or get an answer efficiently.

**Structure:**
1. Greeting (Hi [Name],)
2. Direct statement of purpose.
3. Necessary details (bulleted if >2).
4. Clear call to action or timeline.
5. Sign-off.

**Example:**
> Hi Sarah,
>
> The Q3 marketing budget needs your approval before the Friday deadline.
>
> I’ve attached the finalized spreadsheet. The only major change from Q2 is the $15k reallocation from event sponsorships to digital ads.
>
> Please let me know if you have questions, or reply with your approval.
>
> Best,
> [Sender]

---

## 2. Executive Summary
**Audience:** C-Suite, VP level, busy stakeholders.
**Goal:** Get a fast decision or provide a high-level update without wasting time.

**Structure:**
1. No filler greeting ("Hi David," is enough).
2. **BLUF** (Bottom Line Up Front).
3. Context (only what is strictly necessary).
4. Recommendation / Asks.

**Example:**
> Hi David,
> 
> We need to delay the v2.0 launch by one week (to Nov 15) to resolve a critical security bug in the authentication flow.
>
> **Impact:** Marketing campaigns will be paused; projected revenue impact is minimal.
> **Fix:** The engineering team has identified the root cause and needs 3 days to patch and test.
> 
> Do we have your alignment to communicate this to the board tomorrow?

---

## 3. The "Delicate No" (Firm but Polite)
**Audience:** Clients, eager colleagues, upper management asking for out-of-scope work.
**Goal:** Decline a request while preserving the relationship.

**Structure:**
1. Acknowledge and validate the request (show you understand its importance).
2. State the "No" clearly (don't leave room for false hope).
3. Provide the *brief* reason (usually capacity, current priorities, or scope).
4. Offer an alternative (if applicable).

**Example:**
> Hi Michael,
>
> Thanks for sharing the proposal for the custom reporting dashboard. It looks like a powerful tool for the sales team.
>
> We won't be able to take this on during the current quarter. Our engineering resources are fully committed to the backend migration until December.
>
> As a workaround, the team can export the raw data via the API for you to run in Excel, or we can look at scoping the dashboard project for Q1 planning. Let me know which you prefer.

---

## 4. The Ownership Apology
**Audience:** Affected users, unhappy clients, managers.
**Goal:** Rebuild trust after a mistake.

**Rule:** NEVER use the passive voice ("Mistakes were made", "An error occurred").

**Structure:**
1. State the mistake clearly (What happened).
2. Take ownership (No excuses or blaming external factors).
3. Explain the fix (What is being done right now).
4. Explain the prevention (How you will stop it from happening again).

**Example:**
> Hi Team,
>
> Earlier today, the production database experienced 20 minutes of downtime. I apologize for the disruption this caused to your workflow.
>
> **What happened:** A poorly optimized database migration locked a critical table.
> **The fix:** We killed the migration query and restored normal operation.
> **Prevention:** Going forward, all schema migrations will require a secondary peer review to check for performance implications.
