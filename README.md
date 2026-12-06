# Six-frame two-phase cube solver

Fresh, dependency-free Kociemba solver in `main.ts`. It generates complete twist/slice, flip/slice, twist/flip, corner/slice-permutation and edge/slice-permutation pruning tables at startup. IDA* explores multiple phase-one prefixes through depth 13, then searches phase two with heuristic move ordering. Three rotated axes and their inverse cubes share the best solution. Search uses at most 39 million counted nodes per cube; endpoint caps preserve the shortest solution already found. A verified solution of 16 moves or fewer ends the remaining frames.

Run with Node 22 or newer:

```sh
MAKEFUN_INPUT_DIR=/path/to/kit/practice/input \
MAKEFUN_OUTPUT_DIR=/tmp/rubiks-out node main.ts
```

Defaults: `/input` and `/output`. No packages, network, randomness, clock reads, shipped lookup tables, or practice-specific answers.

Stage 2 measured practice score: **716,323 / 1,000,000**, all ten cubes solved, mean **18.8 moves**. Final runs: **14.374 and 14.538 seconds** on this machine, versus Stage 1's 28.49 and 28.01 seconds (about 49% faster). Peak resident memory across the final runs was approximately **181 MiB**, below the 512 MiB limit. Local runtime is Node **24.22.1**; Node 22 was unavailable here. The entry uses plain JavaScript syntax supported by Node 22.

CPU profiling attributed 24.0 seconds of a 29.2-second Stage 1 run to phase-one search. Stage 2 generates decreasing/non-increasing move masks for all three phase-one pruning tables, intersects them with canonical face moves, and visits surviving moves in their original order. Rejected children avoid recursive calls, coordinate updates and path writes. Move-rank gaps still count every rejected child and preserve the original cutoff exactly. The six 6.5-million-node budgets and 90,000-node endpoint cap are unchanged; no timing enters the solver.

Experiments with larger frame budgets (up to 11 million nodes) and a 270,000-node endpoint cap did not improve practice move counts, including i002, i004 and i006, so those changes were discarded to preserve runtime margin. The speed revision meets the acceptance criterion: unchanged score with both runs comfortably below 28 seconds.

| Cube | Moves | Points / 1,000 |
|---|---:|---:|
| i001 | 19 | 767.313 |
| i002 | 20 | 592.000 |
| i003 | 19 | 698.615 |
| i004 | 19 | 634.349 |
| i005 | 19 | 767.313 |
| i006 | 19 | 634.349 |
| i007 | 20 | 712.000 |
| i008 | 18 | 755.556 |
| i009 | 19 | 698.615 |
| i010 | 16 | 903.125 |

Validation uses the kit's unmodified `program/scorer/score.ts`, with `MAKEFUN_OUTPUT_DIR`, `MAKEFUN_REFERENCE_DIR` and `MAKEFUN_SCORES_DIR` set to the output, practice reference and score directories. Both final executions passed the unmodified kit scorer with 716,323 and ten valid solutions. Recursive byte comparisons passed between the two final output directories and against Stage 1 outputs. Stage 1 also validated rotation/move conjugation and inverse identities on 100 generated legal cube states.
