# Validation

The kit CLI initialized this repository, its beacon anchor, and the MIT license. The public requirements API returned `how_to_submit.readme_template: null`; the README supplies the three live badges for `gullalder/rubiks-cube-solver-01-run-20261129`, the bounty link, and a referral footer.

Final solver configuration: six views, 500,000 nodes per view, runtime-built tables. No practice answers or scramble reference data are shipped or read by the solver.

The sealed kit's `grade-local --worktree --driver process` checked all 46 kit files and ran the solver twice on practice. Result: **10/10 solved**, `passed: 1`, **732,209 / 1,000,000**. The house baseline, independently run on the same set and scored with `program/scorer/score.ts`, scored **564,967**. The improvement is 167,242 points.

| Instance | Solution length | Par |
| --- | ---: | ---: |
| i001 | 16 | 14 |
| i002 | 17 | 15 |
| i003 | 18 | 14 |
| i004 | 20 | 14 |
| i005 | 17 | 16 |
| i006 | 19 | 14 |
| i007 | 19 | 14 |
| i008 | 19 | 15 |
| i009 | 20 | 16 |
| i010 | 17 | 15 |

The kit grader's two practice executions took **20.5 s and 21.3 s**, versus the 60 s limit. A fresh deterministic generated set also solved 10/10, in 17–20 moves, taking 21.8 s. Table initialization alone took 2.15 s and reported approximately 73 MB RSS after construction. These are local measurements, not a guarantee of the server's runtime or memory peak.

`verify.mjs` independently replays every solution using the kit's verifier, checks its format and byte limit, and tests 540 incremental turns against the kit's cube implementation. It also checks each of the three search coordinate rotations. All checks passed on practice and the fresh generated set.

The local grade reported `L1 regrade reproduced byte for byte`; its two executions matched. A separate pair of practice output trees is also compared with `diff -r` before the final commit.

The local grader used Node 22.21.1 and the process driver. Docker is unavailable on this machine, so the actual 1 CPU / 512 MB sandbox was not reproduced. The competition pins Node 22.23.4 for entry execution. The local result digest is therefore not the server result digest. The entry uses only built-in Node modules and its own committed source.

No submission, GitHub publication, or payout operation was performed; this repository is the completed entry artifact.
