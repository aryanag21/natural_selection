"""Lightweight Computational Neural Network Controller.

Features:
- Sensory input neurons (distance sensors, scent gradient, speed, internal energy)
- Hidden interneuron layer with recurrence
- Motor and emotive output neurons
- Full unit activation telemetry tracking
"""
import math
import numpy as np
from typing import Dict, List, Tuple
from simulation.brain.neural_activity import (
    NeuronUnitState,
    REGION_OPTIC_LOBE,
    REGION_ANTENNAL_LOBE,
    REGION_CENTRAL_COMPLEX,
    REGION_MUSHROOM_BODY,
    REGION_DESCENDING_MOTOR
)

class NeuralNetwork:
    """Compact recurrent neural controller for a fly."""

    def __init__(self, genes: Dict[str, float]):
        self.genes = genes
        self.reaction_speed = genes.get("reaction_speed", 0.5)

        # Unit definitions
        # Sensory units (6)
        self.sensory_ids = [
            ("s_obs_fwd", REGION_OPTIC_LOBE, "Obstacle Forward"),
            ("s_obs_lat", REGION_OPTIC_LOBE, "Obstacle Lateral"),
            ("s_scent", REGION_ANTENNAL_LOBE, "Food Scent Gradient"),
            ("s_speed", REGION_CENTRAL_COMPLEX, "Groundspeed Perception"),
            ("s_energy", REGION_MUSHROOM_BODY, "Metabolic Energy Sense"),
            ("s_boundary", REGION_CENTRAL_COMPLEX, "Boundary Proximity")
        ]

        # Hidden interneurons (4)
        self.hidden_ids = [
            ("h_nav_heading", REGION_CENTRAL_COMPLEX, "Central Complex Steering"),
            ("h_obstacle_evasion", REGION_OPTIC_LOBE, "Optic Flow Collision Avoidance"),
            ("h_foraging_drive", REGION_ANTENNAL_LOBE, "Chemosensory Foraging Circuit"),
            ("h_urgency_integrator", REGION_MUSHROOM_BODY, "Urgency & Threat Association")
        ]

        # Motor/output units (4)
        self.motor_ids = [
            ("m_thrust", REGION_DESCENDING_MOTOR, "Descending Thoracic Thrust"),
            ("m_pitch", REGION_DESCENDING_MOTOR, "Descending Pitch Motor"),
            ("m_yaw", REGION_DESCENDING_MOTOR, "Descending Yaw Differential"),
            ("m_burst", REGION_DESCENDING_MOTOR, "Emergency Escape Reflex")
        ]

        # Activations
        self.sensory_acts = np.zeros(len(self.sensory_ids), dtype=np.float32)
        self.hidden_acts = np.zeros(len(self.hidden_ids), dtype=np.float32)
        self.motor_acts = np.zeros(len(self.motor_ids), dtype=np.float32)

        # Structured weights initialized with biologically informed feedforward paths
        # W_in: 4 hidden x 6 sensory
        self.w_in = np.array([
            [-0.2,  0.4,  0.7,  0.1,  0.2, -0.3],  # h_nav_heading
            [ 0.9,  0.7, -0.1, -0.2,  0.0,  0.8],  # h_obstacle_evasion
            [-0.1,  0.0,  0.9,  0.1,  0.8, -0.2],  # h_foraging_drive
            [-0.3,  0.2, -0.2, -0.9, -0.6,  0.5]   # h_urgency_integrator (higher when speed & energy low)
        ], dtype=np.float32)

        # W_rec: 4 hidden x 4 hidden recurrent connections
        self.w_rec = np.array([
            [ 0.3, -0.3,  0.2,  0.1],
            [-0.4,  0.4, -0.2,  0.5],
            [ 0.2, -0.1,  0.3, -0.3],
            [ 0.1,  0.4, -0.2,  0.5]
        ], dtype=np.float32)

        # W_out: 4 motor x 4 hidden
        self.w_out = np.array([
            [ 0.4, -0.2,  0.5,  0.7],  # m_thrust
            [ 0.1,  0.6,  0.1,  0.2],  # m_pitch
            [ 0.8, -0.7,  0.3,  0.4],  # m_yaw
            [-0.2,  0.5, -0.2,  0.9]   # m_burst
        ], dtype=np.float32)

    def forward(self, inputs: List[float], dt: float) -> Tuple[float, float, float, float]:
        """Compute forward pass and return (thrust, pitch, yaw, emergency_reflex)."""
        self.sensory_acts = np.clip(np.array(inputs, dtype=np.float32), 0.0, 1.0)

        # Hidden layer integration with tanh activation
        hidden_input = np.dot(self.w_in, self.sensory_acts) + np.dot(self.w_rec, self.hidden_acts)
        target_hidden = 1.0 / (1.0 + np.exp(-hidden_input))  # Sigmoid

        # Temporal smoothing influenced by reaction_speed gene
        alpha = min(1.0, (0.3 + 0.7 * self.reaction_speed) * (dt / 0.05))
        self.hidden_acts = (1.0 - alpha) * self.hidden_acts + alpha * target_hidden

        # Motor layer
        motor_raw = np.dot(self.w_out, self.hidden_acts)
        # Apply output non-linearities
        self.motor_acts[0] = 1.0 / (1.0 + np.exp(-motor_raw[0]))  # Thrust [0, 1]
        self.motor_acts[1] = np.tanh(motor_raw[1])                # Pitch [-1, 1]
        self.motor_acts[2] = np.tanh(motor_raw[2])                # Yaw [-1, 1]
        self.motor_acts[3] = 1.0 / (1.0 + np.exp(-motor_raw[3]))  # Burst [0, 1]

        return (
            float(self.motor_acts[0]),
            float(self.motor_acts[1]),
            float(self.motor_acts[2]),
            float(self.motor_acts[3])
        )

    def get_unit_states(self) -> List[NeuronUnitState]:
        """Returns structured unit states with region and connectivity."""
        units = []
        for i, (uid, region, _) in enumerate(self.sensory_ids):
            units.append(NeuronUnitState(
                unit_id=uid,
                region=region,
                activation=float(self.sensory_acts[i]),
                category="SENSORY",
                inputs=[],
                outputs=[h[0] for h in self.hidden_ids]
            ))

        for j, (uid, region, _) in enumerate(self.hidden_ids):
            units.append(NeuronUnitState(
                unit_id=uid,
                region=region,
                activation=float(self.hidden_acts[j]),
                category="INTERNEURON",
                inputs=[s[0] for s in self.sensory_ids],
                outputs=[m[0] for m in self.motor_ids]
            ))

        for k, (uid, region, _) in enumerate(self.motor_ids):
            units.append(NeuronUnitState(
                unit_id=uid,
                region=region,
                activation=float(self.motor_acts[k]),
                category="MOTOR",
                inputs=[h[0] for h in self.hidden_ids],
                outputs=[]
            ))

        return units
