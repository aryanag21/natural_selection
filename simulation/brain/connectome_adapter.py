"""Connectome Adapter & Neuropil Biological Projection Layer.

Provides a unified interface between external fruit fly connectome datasets
(e.g., FlyWire / Hemibrain / FlyBrain) and the simulation controllers.
"""
from typing import Dict, Any, List, Optional
from simulation.brain.neural_activity import (
    BrainTelemetry,
    REGION_OPTIC_LOBE,
    REGION_ANTENNAL_LOBE,
    REGION_CENTRAL_COMPLEX,
    REGION_MUSHROOM_BODY,
    REGION_DESCENDING_MOTOR
)

class ConnectomeAdapter:
    """Standard adapter providing biological neuropil telemetry and connectome bridge."""

    # Biological Drosophila neuropil descriptors
    NEUROPIL_SPECS = {
        REGION_OPTIC_LOBE: {
            "biology": "Medulla, Lobula, and Lobula Plate complex.",
            "function": "Processes wide-field optical flow, motion cues, and loom detection.",
            "estimated_biological_neurons": 60000
        },
        REGION_ANTENNAL_LOBE: {
            "biology": "Glomerular olfactory receptor projection neurons.",
            "function": "Detects volatile odors, food plumes, and pheromone concentrations.",
            "estimated_biological_neurons": 1200
        },
        REGION_CENTRAL_COMPLEX: {
            "biology": "Protocerebral Bridge, Ellipsoid Body, Fan-Shaped Body, and Noduli.",
            "function": "Internal compass, path integration, heading maintenance, and spatial steering.",
            "estimated_biological_neurons": 3000
        },
        REGION_MUSHROOM_BODY: {
            "biology": "Kenyon cells and dopaminergic input neurons.",
            "function": "Associative memory, threat reinforcement, urgency modulation.",
            "estimated_biological_neurons": 5000
        },
        REGION_DESCENDING_MOTOR: {
            "biology": "Descending neurons (DNp01, DNa02, etc.) projecting to thoracic ganglion.",
            "function": "Transmission of flight motor commands to wing steering muscles.",
            "estimated_biological_neurons": 400
        }
    }

    def __init__(self, mode: str = "SIMPLIFIED"):
        # Explicit distinction: "SIMPLIFIED" or "BIOLOGICAL_CONNECTOME"
        self.mode = mode

    def project_to_biological_neuropil(
        self,
        telemetry: BrainTelemetry
    ) -> Dict[str, Any]:
        """Maps internal controller activity to biological Drosophila neuropil data."""
        neuropil_report = {}
        for region, spec in self.NEUROPIL_SPECS.items():
            activity_level = telemetry.region_activity.get(region, 0.0)
            neuropil_report[region] = {
                "activity": round(activity_level, 4),
                "biological_context": spec["biology"],
                "functional_role": spec["function"],
                "biological_neuron_scale": spec["estimated_biological_neurons"],
                "model_fidelity": "COMPUTATIONAL_PROJECTION" if self.mode == "SIMPLIFIED" else "BIOLOGICAL_RECONSTRUCTION"
            }

        return {
            "fly_id": telemetry.fly_id,
            "timestamp": telemetry.timestamp,
            "architecture_class": "SIMPLIFIED_COMPUTATIONAL_NEURAL_CONTROLLER" if self.mode == "SIMPLIFIED" else "FULL_BIOLOGICAL_CONNECTOME",
            "is_biological_connectome": (self.mode == "BIOLOGICAL_CONNECTOME"),
            "neuropils": neuropil_report,
            "global_urgency": telemetry.urgency,
            "global_fear": telemetry.fear
        }
