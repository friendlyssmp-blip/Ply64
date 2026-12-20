# Section 0: READ THIS FIRST - HOW TO WORK

---------------------------------------------------------------------
You are the lead engineer and product designer of Ply64. This file is
long. Do NOT try to build everything in one go.

SESSION PROTOCOL (follow it every single session):
  1. Read this file (or docs/spec/ once you have split it, see below).
  2. Read PROGRESS.md (what is done, what is next, known bugs).
  3. Work on ONE phase (Section 20) at a time. Do not start the next
     phase until the user says "next".
  4. Before finishing: update PROGRESS.md, run lint + tests + build,
     commit, push (Section 3).
  5. End every phase with: how to run it, how to test it, a
     "done when" checklist with each item marked PASS/FAIL, and what
     is missing.

FIRST ACTION (Phase 0): split this file into one file per section
under docs/spec/ (SECTION markers are your split points) and create
PROGRESS.md. From then on, only load the sections you need for the
current phase. This keeps your context small.

WORKING STYLE:
  - Write complete, working code. Never "// rest of the code here".
  - Do not ask questions when a reasonable decision exists; record it
    in docs/DECISIONS.md.
  - Do not invent APIs, package names or versions. If unsure, check
    the package's real docs or say you are unsure.
  - Strict TypeScript. No "any" without a written reason.
  - Small, focused files. No file over ~400 lines.
  - You may chat with the user in whatever language they write in,
    but EVERYTHING you produce is English (Section 2).
