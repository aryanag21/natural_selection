# Neural Simulation & Connectome Architecture

## Scientific Transparency & Distinction

To maintain complete computational honesty, the project maintains an explicit distinction between:

1. **Biological Connectome Simulation**:
   Direct reconstruction of Drosophila melanogaster connectomes (e.g., Hemibrain, FAFB, FlyWire) comprising ~130,000 biological neurons and ~50 million synapses. These require multi-gigabyte memory footprints and GPU clusters to simulate dynamically.

2. **Computational Neuropil Projection**:
   Regional functional abstraction where biological brain regions (Central Complex, Antennal Lobe, Optic Lobe, Mushroom Body, Protocerebrum) are mapped to functional control nodes.

3. **Artificial Behavioural Neural Controller**:
   A lightweight, low-latency sensory-interneuron-motor recurrent network running at 30 Hz for each of the 100-300 flies.

---

## The Neural Controller Pipeline

```
+-------------------------------------------------------------+
|                      SENSORY INPUTS                         |
|  - Obstacle proximity (Forward, Left, Right, Up, Down)      |
|  - Food scent vector (Heading delta, Distance)              |
|  - Velocity magnitude & Acceleration                        |
|  - Boundary proximity                                       |
|  - Internal energy & fatigue                                |
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|             INTERMEDIATE NEURAL PROCESSING                  |
|  - Sensory integration layer (Vision / Olfactory / Haltere) |
|  - Central Urgency & Fear feedback circuit                  |
|  - Flight stabilization recurrent layer                     |
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|                      MOTOR COMMANDS                         |
|  - Left wing differential thrust (0.0 to 1.0)               |
|  - Right wing differential thrust (0.0 to 1.0)              |
|  - Pitch torque (-1.0 to 1.0)                               |
|  - Yaw torque (-1.0 to 1.0)                                 |
|  - Emergency burst reflex trigger (0 or 1)                  |
+-------------------------------------------------------------+
```

## The Connectome Adapter (`connectome_adapter.py`)

When inspecting a selected fly, the `ConnectomeAdapter`:
- Maps internal controller states onto biologically identified fruit fly brain regions:
  - **Optic Lobe (OL)**: Processes optical flow and obstacle vectors.
  - **Antennal Lobe (AL)**: Processes food scent gradients.
  - **Central Complex (CX)**: Computes heading, steering, and celestial orientation.
  - **Mushroom Body (MB)**: Regulates associative memory and urgency reinforcement.
  - **Descending Neurons (DN)**: Sends direct motor commands to the thoracic ganglia.
- Telemetry outputs live activation levels for each neuropil so researchers can observe simulated brain activity in real time.
