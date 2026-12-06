"""Neural Activity Telemetry Data Models and Region Definitions.
"""
from dataclasses import dataclass, field
from typing import Dict, List, Any

# Standard biological Drosophila neuropil regions
REGION_OPTIC_LOBE = "Optic Lobe (OL)"
REGION_ANTENNAL_LOBE = "Antennal Lobe (AL)"
REGION_CENTRAL_COMPLEX = "Central Complex (CX)"
REGION_MUSHROOM_BODY = "Mushroom Body (MB)"
REGION_DESCENDING_MOTOR = "Descending Motor (DN)"

@dataclass
class NeuronUnitState:
    unit_id: str
    region: str
    activation: float  # [0.0, 1.0]
    category: str      # "SENSORY", "INTERNEURON", "MOTOR", "EMOTIVE"
    inputs: List[str] = field(default_factory=list)
    outputs: List[str] = field(default_factory=list)

@dataclass
class BrainTelemetry:
    fly_id: str
    timestamp: float
    model_type: str    # "SIMPLIFIED_NEURAL_CONTROLLER" or "BIOLOGICAL_CONNECTOME"
    units: List[NeuronUnitState] = field(default_factory=list)
    region_activity: Dict[str, float] = field(default_factory=dict)
    fear: float = 0.0
    urgency: float = 0.0
    instability: float = 0.0
    energy: float = 100.0
    fatigue: float = 0.0
    sensory_stimulation: float = 0.0

    def to_dict(self) -> Dict[str, Any]:
        return {
            "fly_id": self.fly_id,
            "timestamp": round(self.timestamp, 3),
            "model_type": self.model_type,
            "fear": round(self.fear, 2),
            "urgency": round(self.urgency, 2),
            "instability": round(self.instability, 2),
            "energy": round(self.energy, 2),
            "fatigue": round(self.fatigue, 2),
            "sensory_stimulation": round(self.sensory_stimulation, 2),
            "region_activity": {k: round(v, 3) for k, v in self.region_activity.items()},
            "units": [
                {
                    "unit_id": u.unit_id,
                    "region": u.region,
                    "activation": round(u.activation, 3),
                    "category": u.category,
                    "inputs": u.inputs,
                    "outputs": u.outputs
                }
                for u in self.units
            ]
        }
