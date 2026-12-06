# Neurokernel Integration Analysis

- **Repository**: https://github.com/neurokernel/neurokernel
- **Focus**: GPU-oriented fly-brain emulation framework.
- **Windows / Python Compatibility**: Incompatible with Windows Python 3.12 (relies on legacy PyCUDA and Linux-specific memory management).
- **Integration Strategy**: Replaced with modern pure-Python / NumPy / Numba neural network simulator (`simulation/brain/neural_network.py`) that operates cross-platform on Windows 11 without legacy CUDA toolchain prerequisites.
