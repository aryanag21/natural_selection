# Evolution & Natural Selection Mechanics

## Evolutionary Loop

Natural selection emerges from the physical constraints of the simulation rather than an artificial numerical score.

### 1. The Terminal Zero-Movement Constraint
- Flies are biological engines that must stay in continuous flight.
- If a fly's speed drops below `zero_movement_threshold` ($0.08 \text{ units/s}$) for longer than `zero_movement_grace_period` ($1.5 \text{ seconds}$), it undergoes a terminal explosion event.
- Its active body is removed, its death is recorded, and it can never reproduce again.
- Selection pressure naturally favours flies with appropriate wing strength, energy efficiency, fear recovery, and balanced mass.

### 2. Overlapping Generations
- Flies do not all die simultaneously at the end of a round.
- Individuals mature after reaching `maturity_age` ($5.0 \text{ seconds}$) provided their energy exceeds $50\%$.
- Healthy adult flies coexist with their offspring, creating realistic overlapping generational distributions.

### 3. Parent Selection & Inbreeding Avoidance
- When population is below `carrying_capacity` ($300$) and eligible adults exist:
  - Parent A is chosen probabilistically based on sustained survival time and energy efficiency.
  - Parent B is chosen from candidate partners with an inbreeding penalty applied if they share direct parents or grandparents.
- The resulting offspring is assigned generation $G_{\text{child}} = \max(G_A, G_B) + 1$.

### 4. Genetic Diversity Metrics
- The evolutionary engine tracks:
  - Mean allele values per generation.
  - Variance and Shannon entropy across alleles.
  - Reproduction rates vs. mortality rates.
  - Mutation frequencies (micro vs. full random).
