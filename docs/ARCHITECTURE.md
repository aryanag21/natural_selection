# Natural Selection Architecture

## System Overview

Natural Selection is an artificial-life evolutionary ecosystem. The architecture consists of six decoupled major subsystems operating in an authoritative backend loop connected via real-time WebSockets to a React + Three.js scientific client.

```
+-----------------------------------------------------------------------------------+
|                               FASTAPI BACKEND                                     |
|                                                                                   |
|  +-----------------+     +--------------------+     +--------------------------+  |
|  |  Physics Engine |<--->| Behaviour & Brain  |<--->| Genetics & Evolution     |  |
|  |  (3D kinematics,|     | (Sensory, Fear,    |     | (Genomes, Crossover,     |  |
|  |   aerodynamics) |     |  Motor Control)    |     |  Mutation, Selection)    |  |
|  +--------+--------+     +---------+----------+     +------------+-------------+  |
|           |                        |                             |                |
|           +------------------------+-----------------------------+                |
|                                    |                                              |
|                                    v                                              |
|                        +-----------------------+                                  |
|                        |   Simulation Engine   |                                  |
|                        | (Tick Loop, Lifecycle)|                                  |
|                        +-----------+-----------+                                  |
|                                    |                                              |
|           +------------------------+-----------------------------+                |
|           |                                                      |                |
|           v                                                      v                |
|  +-----------------+                                    +-----------------+       |
|  | SQLite Storage  |                                    | WebSocket / REST|       |
|  | (Snapshots,     |                                    | (Real-time      |       |
|  |  Genealogy)     |                                    |  Streaming)     |       |
|  +-----------------+                                    +--------+--------+       |
+------------------------------------------------------------------|----------------+
                                                                   | WebSocket / JSON
                                                                   v
+-----------------------------------------------------------------------------------+
|                            REACT + THREE.JS CLIENT                                |
|                                                                                   |
|  +-----------------+     +--------------------+     +--------------------------+  |
|  | 3D Viewport     |     | Fly & Brain        |     | Evolution Analytics &    |  |
|  | (Three.js Flies,|     | Inspectors         |     | Genealogy Explorer       |  |
|  |  Particles)     |     | (State, Neurons)   |     | (History, Metrics)       |  |
|  +-----------------+     +--------------------+     +--------------------------+  |
+-----------------------------------------------------------------------------------+
```

## Subsystems

1. **Simulation Engine & Lifecycle** (`simulation/`):
   Authoritative tick loop running at target delta-time `dt = 0.05s`. Coordinates population updates, environmental physics integration, reproduction eligibility, and terminal zero-movement handling.

2. **Flight Physics & Sensory Biomechanics** (`simulation/fly/`):
   Implements 3D vector-aerodynamics (thrust, lift, aerodynamic drag, gravity, wind turbulence) and spatial sensory detection (boundaries, obstacles, food plumes).

3. **Brain & Fear Controller** (`simulation/brain/`):
   Maintains internal state vectors (`fear`, `urgency`, `energy`, `fatigue`, `instability`, `sensory_stimulation`). Neural controller drives motor units. When velocity approaches 0, urgency and fear escalate exponentially.

4. **Genetics & Mutation** (`simulation/genetics/`):
   13 normalized heritable genes spanning physical and behavioural phenotypes. Per-gene crossover, 1% micro-mutation (±0.05 perturbation), and 0.1% chance of complete genome randomization.

5. **Evolution & Selection** (`simulation/evolution/`):
   Overlapping generations, survival-weighted reproduction eligibility, inbreeding avoidance, and complete genealogical ancestry recording.

6. **Persistence & Data Storage** (`backend/database.py`):
   SQLite storage recording experiment metadata, generational trait statistics, and genealogical graphs.
