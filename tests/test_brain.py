"""Unit tests for Brain Controller, Fear Feedback, and Connectome Adapter.
"""
import pytest
from simulation.brain.controller import NeuralBrainController
from simulation.brain.connectome_adapter import ConnectomeAdapter
from simulation.brain.fear import FearSystem
from simulation.genetics.gene_catalogue import GENE_CATALOGUE

def test_fear_system_escalation():
    genes = {k: 0.5 for k in GENE_CATALOGUE}
    fear_sys = FearSystem(genes)

    # Initial state
    assert fear_sys.fear == 10.0

    # Low speed below threshold causes fear and urgency to escalate
    fear_sys.update(dt=0.1, speed=0.01, zero_speed_threshold=0.08, sensory_stim=50.0, fatigue=0.0)
    assert fear_sys.fear > 10.0
    assert fear_sys.urgency > 10.0

def test_neural_brain_controller_telemetry():
    genes = {k: 0.5 for k in GENE_CATALOGUE}
    controller = NeuralBrainController("test_fly", genes)

    sensory_inputs = [0.2, 0.1, 0.8, 0.4, 0.9, 0.1]
    cmd = controller.step(
        dt=0.05,
        sensory_inputs=sensory_inputs,
        current_speed=2.5,
        zero_speed_threshold=0.08,
        energy=95.0,
        fatigue=5.0,
        timestamp=1.0
    )

    assert cmd.thrust_left >= 0.0
    assert cmd.thrust_right >= 0.0

    telemetry = controller.get_telemetry(1.0)
    assert telemetry.fly_id == "test_fly"
    assert len(telemetry.units) > 0
    assert "Central Complex (CX)" in telemetry.region_activity

def test_connectome_adapter_transparency():
    genes = {k: 0.5 for k in GENE_CATALOGUE}
    controller = NeuralBrainController("test_fly", genes)
    telemetry = controller.get_telemetry(1.0)

    adapter = ConnectomeAdapter(mode="SIMPLIFIED")
    report = adapter.project_to_biological_neuropil(telemetry)

    assert report["is_biological_connectome"] is False
    assert report["architecture_class"] == "SIMPLIFIED_COMPUTATIONAL_NEURAL_CONTROLLER"
    assert "Central Complex (CX)" in report["neuropils"]
