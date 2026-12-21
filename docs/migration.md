# Card migration, v1 tiers to v2 layers

Card ids do not change, so saved review progress (`card/<id>`) is kept.

| Card | v1 tier | v2 layer | v2 module | State |
|---|---|---|---|---|
| `berge-maximum` | 2 | 1 | 1.4 | exists, extend (one exercise without a solution, short proof sketch) |
| `envelope` | 2 | 1 | 1.4 | exists |
| `kkt-cq` | 2 | 1 | 1.4 | exists |
| `topkis` | 3 | 1 | 1.8 | exists |
| `brouwer-kakutani` | 4 | 1 | 1.7 | exists |
| `contraction-vfi` | 5 | 1 | 1.6 | exists, add Blackwell's conditions |
| `ramsey-phase` | 5 | 1 | 1.5 | exists, application card |
| `myerson-ironing` | 7 | 2 | 2.4 | exists, moves to Layer 2 |
| `weierstrass` | 1 | 1 | 1.2 | planned in v1, written in Layer 1 |
| `implicit-function` | 2 | 1 | 1.4 | planned in v1, written in Layer 1 |
| `dmp` | 8 | 2 | 2.6 | planned, stays planned in Layer 2 |

All other Layer 1 cards are new. See `layer1_map.md`.
