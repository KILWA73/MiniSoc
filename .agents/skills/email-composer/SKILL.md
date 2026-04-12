---
name: email-composer
description: |
  Use this skill to draft, revise, or reply to emails and professional messages. Triggers: "draft an email", "reply to this", "write a message to the team", "make this sound more professional", "how do I say no politely". This skill enforces specific tone guidelines to avoid generic AI-speak (e.g., no "I hope this email finds you well", no overly apologetic language). Applies to Slack/Teams messages as well.
---

> Load "references/tone-guide.md" before proceeding.



# Email / Message Composer

## Core Philosophy

Modern business communication should be **clear, concise, and human**.
Avoid "AI-isms" that make the sender look robotic or insincere.



## 🚫 The "Never Use" List (Clichés to Avoid)

NEVER use these phrases unless explicitly requested by the user:
1. "I hope this email finds you well."
2. "Please do not hesitate to reach out."
3. "At your earliest convenience."
4. "I wanted to reach out..." (Just ask the question).
5. "Just following up..." (Provide the context instead).
6. "Thank you for your understanding." (Often sounds passive-aggressive).
7. "Apologies for any inconvenience caused." (Vague; be specific if you must apologize).
8. "Delve", "Leverage", "Synergy", "Tapestry"



## ✅ Best Practices

1. **BLUF (Bottom Line Up Front):** Put the main request or conclusion in the first two sentences.
2. **Action-Oriented:** If you need the recipient to do something, state it clearly (e.g., "Please approve by EOD Tuesday").
3. **Scannability:** Use bullet points for lists of 3 or more items.
4. **Brevity:** Shorter is always better. Respect the reader's time.



## 🎭 Tone Profiles

See `references/tone-guide.md` for specific vocabulary and structural examples for different contexts (e.g., Executive Summary, Team Update, Delicate Refusal).

By default, use the **Direct & Professional** tone unless the user specifies otherwise.



## The Workflow

1. **Analyze the Request:**
   - Who is the audience? (Manager, Direct Report, External Client, Vendor)
   - What is the goal? (Inform, Request Action, Apologize, Push Back)
   - What is the context? (Urgent, Routine, Delicate)
2. **Draft the Message:**
   - Apply the BLUF principle.
   - Strip out all clichés and filler.
3. **Present to User:**
   - Output the raw text. If the message is highly sensitive, provide a brief note to the user explaining *why* you phrased it a certain way.