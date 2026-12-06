"""Gene Catalogue for Natural Selection Evolutionary Fly Simulator.

Defines all 13 heritable physical and behavioural traits, their normalized
ranges [0.0, 1.0], descriptions, and behavioral impact mappings.
"""
from dataclasses import dataclass
from typing import Dict, Tuple

@dataclass(frozen=True)
class GeneDefinition:
    name: str
    category: str  # "PHYSICAL" or "BEHAVIOURAL"
    min_val: float
    max_val: float
    default_val: float
    description: str

GENE_CATALOGUE: Dict[str, GeneDefinition] = {
    # Physical Traits
    "wing_strength": GeneDefinition(
        name="wing_strength",
        category="PHYSICAL",
        min_val=0.0,
        max_val=1.0,
        default_val=0.5,
        description="Thrust force capacity and forward/vertical acceleration potential."
    ),
    "wing_endurance": GeneDefinition(
        name="wing_endurance",
        category="PHYSICAL",
        min_val=0.0,
        max_val=1.0,
        default_val=0.5,
        description="Resistance to fatigue accumulation during sustained flapping."
    ),
    "wing_frequency": GeneDefinition(
        name="wing_frequency",
        category="PHYSICAL",
        min_val=0.0,
        max_val=1.0,
        default_val=0.5,
        description="Base wing oscillation rate. Increases agility at cost of energy drain."
    ),
    "energy_efficiency": GeneDefinition(
        name="energy_efficiency",
        category="PHYSICAL",
        min_val=0.0,
        max_val=1.0,
        default_val=0.5,
        description="Metabolic efficiency converting energy stores into mechanical work."
    ),
    "flight_stability": GeneDefinition(
        name="flight_stability",
        category="PHYSICAL",
        min_val=0.0,
        max_val=1.0,
        default_val=0.5,
        description="Aerodynamic damping resisting turbulence and maintaining heading."
    ),
    "body_mass": GeneDefinition(
        name="body_mass",
        category="PHYSICAL",
        min_val=0.0,
        max_val=1.0,
        default_val=0.5,
        description="Physical body mass affecting inertia, momentum, and gravity pull."
    ),

    # Behavioural Traits
    "fear_sensitivity": GeneDefinition(
        name="fear_sensitivity",
        category="BEHAVIOURAL",
        min_val=0.0,
        max_val=1.0,
        default_val=0.5,
        description="Sensitivity of urgency/fear escalation as movement speed decreases."
    ),
    "panic_threshold": GeneDefinition(
        name="panic_threshold",
        category="BEHAVIOURAL",
        min_val=0.0,
        max_val=1.0,
        default_val=0.5,
        description="Velocity threshold below which emergency reflex triggers."
    ),
    "panic_intensity": GeneDefinition(
        name="panic_intensity",
        category="BEHAVIOURAL",
        min_val=0.0,
        max_val=1.0,
        default_val=0.5,
        description="Magnitude of emergency motor bursts during panic states."
    ),
    "recovery_rate": GeneDefinition(
        name="recovery_rate",
        category="BEHAVIOURAL",
        min_val=0.0,
        max_val=1.0,
        default_val=0.5,
        description="Rate at which internal fear and urgency calm once velocity is restored."
    ),
    "reaction_speed": GeneDefinition(
        name="reaction_speed",
        category="BEHAVIOURAL",
        min_val=0.0,
        max_val=1.0,
        default_val=0.5,
        description="Temporal responsiveness to sensory stimuli and obstacles."
    ),
    "spatial_awareness": GeneDefinition(
        name="spatial_awareness",
        category="BEHAVIOURAL",
        min_val=0.0,
        max_val=1.0,
        default_val=0.5,
        description="Radius and field of view for obstacle, boundary, and food detection."
    ),
    "sensory_sensitivity": GeneDefinition(
        name="sensory_sensitivity",
        category="BEHAVIOURAL",
        min_val=0.0,
        max_val=1.0,
        default_val=0.5,
        description="Detection threshold for environmental food scents and air currents."
    )
}

PHYSICAL_GENES = [k for k, v in GENE_CATALOGUE.items() if v.category == "PHYSICAL"]
BEHAVIOURAL_GENES = [k for k, v in GENE_CATALOGUE.items() if v.category == "BEHAVIOURAL"]
ALL_GENES = list(GENE_CATALOGUE.keys())
