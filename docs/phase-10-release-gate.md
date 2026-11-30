# Phase 10 — release gate

Before merging:
- Run TCG global validation on phase-10; all jobs must pass on the final commit.
- Export existing collections before mobile testing; verify import/export, independent Jumbo quantities, Pocket and physical navigation.
- Apply supabase/tcg.sql only in the intended project after reviewing existing schema. Test two sessions with a disposable account, including conflict rejection. Do not overwrite production collections.
- Confirm incomplete catalog warnings. Live has no verified cards; Jumbo images and remaining French release gaps are not resolved.
- Verify external release evidence before treating reviewed language scope as exhaustive.
- Merge only after validation and manual checks. No automatic publication from this workflow.
