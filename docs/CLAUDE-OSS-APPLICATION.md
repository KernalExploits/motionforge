# Claude for Open Source: preparation and evidence

Independent project; no Anthropic affiliation, endorsement or approval. This document is educational and is not a submitted application. Do not submit until all eligibility facts and the applicant's details are verified. Program conditions are subject to change.

Official references (checked December 31, 2026):
- [Program and application](https://claude.com/contact-sales/claude-for-oss)
- [Terms and conditions](https://www.anthropic.com/claude-for-oss-terms)
- [Supported regions](https://www.anthropic.com/legal/supported-regions)

## Eligibility at the time of application

The current program offers approved individuals six months of Claude Ultra. The published cap is 10,000 recipients unless increased; reviews are discretionary. The older star-count threshold is not the criterion stated in the current rules.

The applicant needs at least one of these Maintainer Track qualifications:

- Maintained software collectively used by at least 500 dependent repositories, or by 100 dependent packages.
- At least 200,000 aggregate monthly downloads from maintained public-registry packages.
- A recognized foundation/language project lists the applicant as a core committer or maintainer.
- At least 100 authored, merged pull requests in other owners' public repositories during the last year.
- A maintained repository has had merged pull requests from at least 20 different external contributors during the last year.
- An OpenSSF criticality score of 0.4 or greater for a maintained repository.

Applicants without those measures can present a discretionary case showing that their maintained or substantially contributed project is genuinely important to the downstream open-source ecosystem. A future promise of impact alone does not establish that case.

Every applicant additionally must be a natural person, at least 18 and above the applicable age-of-majority requirement; legally resident in a supported location and not legally restricted; have a two-year-old or older GitHub account in good standing; demonstrate public OSS activity in the prior 90 days; work on at least one OSI-licensed project; and satisfy the program's restrictions on Anthropic workforce/family connections. Check the full official terms.

**Initial release assessment:** MotionForge is a new independent toolkit. There is no validated evidence of the numerical adoption/contribution thresholds or meaningful downstream dependence. Its original MIT licensing and real maintenance may help demonstrate open-source activity, but do not confer automatic eligibility. Account age and other personal requirements must be separately checked by the applicant.

## Evidence to collect legitimately

| Evidence | How to collect | Before applying |
|---|---|---|
| GitHub account age | Public profile/creation date | Verify that two years have elapsed. |
| Relevant OSS activity | Public commit, release and PR history | Link substantive, dated work; exclude artificial activity. |
| License | Repository LICENSE and dependency notices | Confirm OSI-approved original project license. |
| Usage/dependents | GitHub dependency graph, registry data, linked downstream projects | Record exact date and source; report only real observed adoption. |
| Contributors | Merged PRs from distinct external people | Exclude owners, spam and automated trivial contributions. |
| Actual technical quality | CI runs, reproducible issue tests, release logs | Link passing and failing test results honestly. |
| Ecosystem significance | Public downstream use cases, integrations, issue discussions | Explain why MotionForge matters with tangible examples, not speculative metrics. |

The policy also notes that duplicative, automated or trivial activity may be discounted. Never buy stars, stage fake pull requests, fabricate downloads or post duplicate applications. A meaningful project should be maintained independently of any subscription incentive.

## Draft (for later review)

**Use of subscription:** I intend to use Claude Code to improve the MotionForge toolkit's portability, documentation and release maintenance. Specific work includes reproducing user-reported animation and accessibility issues, reviewing lifecycle cleanup, building regression fixtures across frameworks and browsers, and helping contributors submit well-tested changes.

**Project explanation:** MotionForge is an independent open-source toolkit for building and verifying frontend interactions with Agent Skills-compatible coding agents. It focuses on recurring implementation and maintenance work: choosing an appropriate animation technique, using reusable source components, preserving reduced-motion and keyboard access, and documenting a repeatable browser verification process.

The project is designed around focused skills, runnable examples, individually useful components, and explicit quality checks. The aim is for contributors to spend less time repeating integration instructions and more time testing the actual frontend behavior. Its original code is licensed under MIT, with third-party packages governed by their own licenses.

My maintenance plan is to triage reproducible issues, review contributions, test browser and framework upgrades, keep installation changes reversible, and publish clear versioned release notes. I would use the subscription to support this ongoing work, including improving test coverage and correcting bugs rather than merely generating additional material.

MotionForge is at an early stage. I am not claiming existing downstream dependency counts, download numbers or contributor figures without evidence. I would supply verifiable public links and adoption evidence when I meet a current eligibility route.

> The draft above is intentionally candid. Do not represent it as an eligible submission while the applicant fails a general criterion or has no credible track evidence. Update project-specific claims against the actual release, then add qualifying evidence before submitting.

## Maintenance milestones

- After each release: reproduce the installation workflow in a clean project, review dependency advisories, and verify the documentation build.
- Track issues with version, environment, expected/actual behavior and a minimum reproduction.
- Prioritize fixes to accessibility, lifecycle cleanup and incorrect instructions before expanding catalog breadth.
- Review genuine usage/contribution evidence at a sensible milestone; publish only accurate metrics.
- Re-check the official policy immediately before applying. Acceptance decisions belong solely to Anthropic and may not come with a rejection notice or review timeline.
