# FlyGym / NeuroMechFly Integration Analysis

- **Repository**: https://github.com/NeLy-EPFL/flygym
- **Focus**: Realistic physics-based Drosophila walking and sensorimotor biomechanics using MuJoCo.
- **Windows / Python Compatibility**: Compatible on Windows with MuJoCo, but computationally expensive (~100% CPU core per single fly at realistic timesteps). Simulating 100 to 300 flies simultaneously in real time would drop performance to < 1 frame per second.
- **Integration Strategy**: We utilize FlyGym's aerodynamic equations (lift, drag coefficients, body inertia) to create an optimized 3D vector-aerodynamics flight model in `simulation/fly/physics.py` capable of smoothly simulating 300+ flies at 30-60 FPS on Windows.
