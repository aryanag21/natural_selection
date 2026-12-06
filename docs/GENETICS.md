# Genetics Specification

## Heritable Gene Catalogue

Every fly genome contains 13 normalized floating-point genes in the range $[0.0, 1.0]$:

### Physical Genes
1. **`wing_strength`**: Determines maximum thrust force and acceleration capacity.
2. **`wing_endurance`**: Reduces the rate at which muscle fatigue accumulates during high-frequency flapping.
3. **`wing_frequency`**: Base flapping oscillation rate; increases top speed and agility at the cost of higher metabolic consumption.
4. **`energy_efficiency`**: Determines metabolic conversion rate from food/energy stores into mechanical flight power.
5. **`flight_stability`**: Aerodynamic damping; resists wind turbulence and stabilizes rotational jitter.
6. **`body_mass`**: Physical inertia; affects acceleration responsiveness and gravitational pull.

### Behavioural Genes
7. **`fear_sensitivity`**: Gain multiplier on velocity-drop detection; higher values trigger urgency earlier as speed falls.
8. **`panic_threshold`**: Velocity threshold below which panic reactions are activated.
9. **`panic_intensity`**: Force multiplier applied during emergency escape manoeuvres.
10. **`recovery_rate`**: Rate of fear and urgency decay once velocity is safely restored.
11. **`reaction_speed`**: Temporal smoothing factor for obstacle and boundary avoidance steering.
12. **`spatial_awareness`**: Sensory field radius for obstacle detection and boundary avoidance.
13. **`sensory_sensitivity`**: Detection threshold for food olfactory plumes.

---

## Inheritance Mechanics

### 1. Two-Parent Crossover
Two eligible parents ($P_A$ and $P_B$) contribute genetic material to an offspring.
- **Uniform Crossover**: For each gene locus $i$, the allele is selected with probability 0.5 from $P_A$ or $P_B$:
  $$g_{\text{child}, i} = \begin{cases} g_{A, i} & \text{with } p = 0.5 \\ g_{B, i} & \text{with } p = 0.5 \end{cases}$$
- **Blended Inheritance (Optional)**:
  $$g_{\text{child}, i} = \alpha g_{A, i} + (1 - \alpha) g_{B, i} + \epsilon$$

### 2. Full-Genome Randomisation
- Each offspring has an explicit **0.1% (0.001)** probability of a total genome reset.
- When triggered, all 13 genes are drawn uniformly at random from $[0.0, 1.0]$.
- This is flagged as `FULL_RANDOM_MUTATION` in the genealogy ledger.

### 3. Micro-Mutation
- Each gene has a independent **1.0% (0.01)** probability of micro-mutation.
- Perturbation magnitude is drawn from a normal distribution $\mathcal{N}(0, 0.05)$.
- The resulting value is clamped strictly to $[0.0, 1.0]$.
- All mutation events record: gene name, previous value, mutated value, and delta.
