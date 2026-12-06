"""Unit tests for Terminal Explosion Lifecycle, Persistence Condition, and Event Emission.
"""
import pytest
import numpy as np
from simulation.fly.fly import Fly
from simulation.engine import SimulationEngine

def test_controlled_stall_explosion_lifecycle():
    engine = SimulationEngine(sim_config={
        "initial_population": 5,
        "zero_movement_threshold": 0.08,
        "zero_movement_grace_period": 1.0,
        "time_step": 0.05
    })
    
    # Take one fly and force its velocity to zero and energy to zero
    test_fly = engine.population.all()[0]
    test_id = test_fly.id
    
    # 1. Step while healthy - verify not terminated
    for _ in range(5):
        frame = engine.step()
        assert test_fly.is_alive is True
        assert test_fly.zero_movement_timer == 0.0
        
    # 2. Force stall (speed < 0.08)
    test_fly.controller.physics.velocity = np.zeros(3, dtype=np.float64)
    test_fly.controller.physiology.energy = 0.0
    
    # Step for 0.5s (10 ticks * 0.05s = 0.5s) - grace period is 1.0s, so should still be alive
    for _ in range(10):
        frame = engine.step()
        # Maintain stall
        if test_fly.is_alive:
            test_fly.controller.physics.velocity = np.zeros(3, dtype=np.float64)
            test_fly.controller.physiology.energy = 0.0
            
    assert test_fly.is_alive is True
    assert test_fly.zero_movement_timer >= 0.45
    assert test_fly.zero_movement_timer < 1.0
    
    # 3. Step past the 1.0s grace period (another 12 ticks)
    terminal_events_seen = []
    for _ in range(15):
        frame = engine.step()
        if test_fly.is_alive:
            test_fly.controller.physics.velocity = np.zeros(3, dtype=np.float64)
            test_fly.controller.physiology.energy = 0.0
        for exp in frame.terminal_explosions:
            if exp["fly_id"] == test_id:
                terminal_events_seen.append(exp)
                
    # 4. Verify exactly ONE explosion event was generated
    assert len(terminal_events_seen) == 1
    exp_event = terminal_events_seen[0]
    assert exp_event["fly_id"] == test_id
    assert exp_event["cause"] in ["ZERO_MOVEMENT_STALL", "ENERGY_DEPLETION_STALL"]
    assert "position" in exp_event or "final_position" in exp_event
    
    # 5. Verify marked deceased and removed from active population
    assert test_fly.is_alive is False
    assert test_fly.death_time is not None
    assert engine.population.get(test_id) is None
    
    # 6. Verify historical record remains available
    details = engine.get_fly_details(test_id)
    assert details is not None
    assert details["fly_id"] == test_id
    assert details["is_alive"] is False or details.get("cause") is not None
    
    # 7. Verify dead fly cannot reproduce
    assert test_fly.is_eligible_to_reproduce(engine.clock.sim_time) is False

def test_brief_movement_dip_does_not_terminate():
    """Verify that a fly that briefly drops below threshold and resumes movement is NOT terminated."""
    engine = SimulationEngine(sim_config={
        "initial_population": 5,
        "zero_movement_threshold": 0.08,
        "zero_movement_grace_period": 1.5,
        "time_step": 0.05
    })

    test_fly = engine.population.all()[0]

    # Momentary stall for 0.3s (6 ticks) by keeping energy and speed 0
    for _ in range(6):
        test_fly.controller.physics.velocity = np.zeros(3, dtype=np.float64)
        test_fly.controller.physiology.energy = 0.0
        engine.step()

    assert test_fly.is_alive is True
    assert test_fly.zero_movement_timer > 0.1

    # Resume normal movement for 25 ticks (1.25s) with full energy
    for _ in range(25):
        test_fly.controller.physics.velocity = np.array([3.0, 0.2, 3.0], dtype=np.float64)
        test_fly.controller.physiology.energy = 90.0
        engine.step()

    # Timer should have decayed / reset to zero
    assert test_fly.is_alive is True
    assert test_fly.zero_movement_timer == 0.0
