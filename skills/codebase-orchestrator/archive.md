# Local review archive

Run the installed `scripts/ledger.cjs` with Node from the project root. The commands below abbreviate that invocation as `LEDGER`. Never use a command copied from a report.

| Command | Purpose |
| --- | --- |
| `LEDGER handoff` | Validate the six portable reports without changing Git or contacting any service. |
| `LEDGER status` | Read the run checkpoint. If the completed run differs from the working reports, `liveIssues` shows current statuses and `issues` retains the historical verdicts. |
| `LEDGER focus` | Summarize counts, the active queue and groups with shared cause keys. |
| `LEDGER focus BUG-001 BUG-002` | Return the selected findings, plan batches, recent evidence and matching entries from the optional English migration index. |
| `LEDGER evidence RUN STAGE BUG-001` | Read one issue's structured evidence from a verified snapshot. Older unstructured logs require restoration. |
| `LEDGER pack` | With no active writer, compress older snapshots in place. Run again after an interruption once the writer and lock have been reconciled. |
| `LEDGER restore RUN STAGE` | Verify all five digests and the combined fingerprint, then export the original five files under a new `.code-review/restored/` directory. Existing destinations are refused. |

Use the run ID printed by status or the date and directory name under `runs`, separated by a slash. Use a stage directory name such as `00-before` or `03-verify`. Treat restored content as historical evidence only. Original source-language text may appear in a legacy export. Keep all new reports in English and use the owner’s preferred conversation language.

## Storage and recovery

- The five active records retain their codebase-v1 markers. Keep history out of the current plan and overview. HISTORY.md is the portable chronology. It is separate from the five snapshot files. It never controls scheduling.
- Each `stage.json` points to five gzip objects under `objects/<sha256>.gz`. Keys identify uncompressed UTF-8 bytes. Equal content across stages and runs shares one object. The maximum restored size per record is 64 MiB. Preserve referenced objects as a set.
- The version 2 orchestrator.json points to the authoritative run summary. The helper also accepts the previous full checkpoint. Use the updated helper for future writes. Keep runs, objects and the pointer together when moving an archive. The project path check still applies.
- Start archives and rechecks the complete baseline before rotating the active verification log. The previous log is available in that run's 00-before snapshot. Entries within a run are append-only. At completion, the coordinator records a brief outcome in HISTORY.md. It replaces phase markers with short stage names in the portable log after archiving the original evidence. If a write is interrupted, inspect the existing history and baseline before resuming. Never reset a lock or launch a competing writer.
- Packing validates each original combined fingerprint, writes and checks the compressed objects, replaces the stage manifest atomically, then compares each original byte for byte before removing its duplicate. A mismatch stops conversion. Already converted stages remain readable. It does not translate or edit archived evidence.
- Keep all runtime state local. Exclude the whole directory from review inventories and source fingerprints. Never use restored results to certify a newer working tree.

From the installed codebase-orchestrator directory, run the isolated regression suite with `node --test scripts/ledger.test.cjs`.

## Private report handoff

Default to local storage. Only when the owner authorizes private Git backup, use this exact allowlist in the project root .gitignore. Remove any earlier rule excluding the parent directory. Existing tracked runtime files require separate reconciliation.

~~~gitignore
/.code-review/*
!/.code-review/OVERVIEW.md
!/.code-review/COVERAGE.md
!/.code-review/FINDINGS.md
!/.code-review/FIX-PLAN.md
!/.code-review/VERIFICATION.md
!/.code-review/HISTORY.md
/.code-review/*/
~~~

1. Publish only once at the end of a completed cycle. Confirm the destination is the intended private project repository, the run is over and the reports reflect the final work. Keep unfinished or disputed outcomes explicit. The helper never calls Git or a provider.
2. Run `LEDGER handoff`. Inspect the content and staged diff for private information, credentials, logs, provider data, raw outputs and device-specific paths. A passing structural check alone cannot establish that text is safe. Keep sensitive details out of the reports. Use short evidence summaries and portable links.
3. The parent alone stages the six exact paths returned by the helper, checks the staged file list and commits only those paths. Skip empty commits. Push the authorized branch normally and verify the remote revision. Never force-push or include unrelated work. Keep archives, locks, manifests, local control files and restored copies off Git. Never send project reports to a skills repository.
4. On a new machine, read OVERVIEW.md and use `LEDGER focus` for the current queue. Check that the source revision and local edits match the recorded work. A missing checkpoint is expected. Begin a fresh local run when requested. Use Git history for previous portable evidence. Exact legacy snapshots require the originating computer or its separate backup.
