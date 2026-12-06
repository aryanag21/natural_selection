# Natural Selection – Evolutionary Fly Simulator

An artificial-life ecosystem populated by simulated flies with inherited genetics, 3D vector aerodynamics, neural behavioral controllers, fear/urgency feedback, overlapping generations, and natural selection driven by a terminal movement constraint.

---

## Key Features

1. **Physical Flight Simulation**: 3D movement with thrust, lift, drag, inertia, boundary collisions, obstacles, and ambient wind turbulence.
2. **Genetic Heredity**: 13 heritable physical and behavioral genes, two-parent uniform crossover, 1% micro-mutation (±0.05 magnitude), and 0.1% full-genome randomization.
3. **Emergency Fear Feedback**: Internal state tracking (`fear`, `urgency`, `energy`, `fatigue`, `instability`). Velocity drops trigger urgency and panic reflexes.
4. **Natural Selection by Motion**: Zero-movement terminal explosion constraint. Flies that stop moving undergo a terminal event and are removed from the breeding pool.
5. **Overlapping Generations**: Surviving adults reproduce with eligible partners while inbreeding penalties maintain genetic diversity.
6. **Real-Time Scientific Interface**: React + Three.js dark visualization interface with 3D fly tracking, state color coding, flight trails, explosion particle VFX, fly inspector, evolution charts, and genealogy tree.
7. **Biological Connectome Adapter**: Clear distinction between biological Drosophila connectome structures (Central Complex, Antennal Lobe, Optic Lobe, Mushroom Body) and the computational neural controller.

---

## Directory Structure

```text
natural_selection/
├── backend/          # FastAPI server, WebSockets, SQLite persistence
├── simulation/       # Authoritative Python simulation engine
│   ├── fly/          # Physics, sensory, physiology, flight control
│   ├── brain/        # Neural network, fear/urgency, connectome adapter
│   ├── genetics/     # Genome, crossover, mutation, gene catalogue
│   ├── evolution/    # Selection, genealogy, generational stats
│   ├── environment/  # Obstacles, food, wind, disturbances
│   └── config/       # JSON configuration presets
├── frontend/         # React, TypeScript, Three.js 3D client
├── data/             # Persistent SQLite databases and snapshots
├── external/         # Neuroscience repository evaluations and interfaces
├── tests/            # Pytest test suite
└── docs/             # Technical specifications and architectural diagrams
```

---

## Quick Start (Windows)

### 1. Initial Setup
Run the automated installation script:
```powershell
.\scripts\setup_environment.ps1
.\scripts\install_dependencies.ps1
```

### 2. Launch Simulation
Simply double click or execute:
```cmd
start.bat
```
This launches:
- The FastAPI backend on `http://127.0.0.1:8000` (API docs at `/docs`)
- The React + Three.js frontend on `http://localhost:5173`

To stop the simulation:
```cmd
stop.bat
```

### 3. Run Tests
```powershell
pytest -v
```
