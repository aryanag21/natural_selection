# FlyBrain (HEREISCB) Integration Analysis

- **Repository**: https://github.com/HEREISCB/flybrain
- **Focus**: Whole-brain fruit fly neural simulation and 3D visualization.
- **Role in Natural Selection**: Provides regional neuropil structures (Antennal Lobe, Central Complex, Optic Lobe, Mushroom Body, Protocerebrum) and activity maps.
- **Windows / Python Compatibility**: Python with PyTorch. Compatible, but full 100k+ neuron spiking network is too heavy to run for 100-300 flies simultaneously in real time.
- **Integration Strategy**: We expose an adapter in `simulation/brain/connectome_adapter.py` that projects simplified controller activity into these biological neuropil regions for selected-fly inspection.
