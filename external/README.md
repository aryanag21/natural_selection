# External Neuroscience & Physics Resources Evaluation

This directory contains research, architectural analyses, integration adapters, and data interfaces for the 6 candidate external fruit-fly neuroscience and biomechanics repositories mandated by the Natural Selection specification.

---

## Evaluation Summary Table

| Resource | Target Purpose | Primary Platform / Language | Windows Compatibility | Direct Runtime Feasibility | Integration Decision |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **FlyBrain** (HEREISCB) | Whole-brain simulation, neural activity | Python, PyTorch, WebGL | Moderate (requires mesh data & torch) | High (Data & regional model adapter) | **Adapter layer**: Extract region/neuropil topology and activation patterns into `connectome_adapter.py`. |
| **FlyLab** (comfuture) | Connectome simulation & motor mapping | TypeScript / WebGL / Python | High | Moderate | **Frontend & motor reference**: Architecture referenced for sensory-to-motor mapping. |
| **FlyBrainLab** | Connectome exploration & circuit execution | Python, FFBO, Neo4j, Docker | Low on Windows (Docker/Linux native) | Low for real-time 100+ flies | **Offline Reference**: Used for circuit schemas (central complex, antennal lobe) mapped into local controller. |
| **Neuroglancer** (Google) | 3D volumetric neuron mesh rendering | WebGL / TypeScript / Python | High (via WebGL / iframe) | High (Inspection layer) | **Inspection Link**: Integrated via WebGL bridge/exporter for high-res mesh inspection. |
| **Neurokernel** | GPU fly-brain emulation | Python, PyCUDA, Linux | Incompatible with modern Win/Py3.12 (abandoned PyCUDA/Py2/3.7 stack) | Infeasible directly | **Documented alternative**: Modern local modular neural controller with biologically grounded regions. |
| **FlyGym** (EPFL) | Physics & sensorimotor biomechanics | Python, MuJoCo, Gymnasium | Moderate (High CPU overhead per single fly) | Too heavy for 300 simultaneous flies | **Kinematic flight alternative**: Biomechanically informed 3D flight aerodynamics controller built in `simulation/fly/physics.py`. |

---

## Architectural Transparency Rule

To uphold strict scientific integrity:
1. **Biological Connectome vs. Simplified Controller**: The simulation clearly labels whether an individual fly is driven by the biologically grounded connectome topology or by the fast simplified computational neural network controller.
2. **Modular Adapter**: All neural activity is channeled through `simulation/brain/connectome_adapter.py` and `simulation/brain/neural_activity.py` using standardized neuron/neuropil activation schemas.
3. **No Fake Connectome Data**: Synthetic neural units and genuine connectome nodes are clearly distinguished by region code and unit ID.
