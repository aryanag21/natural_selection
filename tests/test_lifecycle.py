"""Unit tests for Lifecycle, Terminal Zero-Movement Event, and Death Ledger.
"""
import pytest
import numpy as np
from simulation.fly.fly import Fly

def test_zero_movement_terminal_event():
    fly = Fly(fly_id="fly_stall_test")
    # Deplete energy so fly cannot maintain flight
    fly.controller.physiology.energy = 0.0
    fly.controller.physics.velocity = np.zeros(3)

    config = {
        "zero_movement_threshold": 0.08,
        "zero_movement_grace_period": 0.15
    }

    # Step past grace period (4 * 0.05 = 0.2s > 0.15s)
    event = None
    time = 0.0
    for _ in range(6):
        time += 0.05
        res = fly.step(
            dt=0.05,
            timestamp=time,
            config=config,
            wind_vector=np.zeros(3),
            obstacles=[],
            food_sources=[],
            bounds={"x_min": -50, "x_max": 50, "y_min": 0, "y_max": 60, "z_min": -50, "z_max": 50}
        )
        if res:
            event = res
            break

    assert event is not None
    assert fly.is_alive is False
    assert event["fly_id"] == "fly_stall_test"
    assert "DEPLETION" in event["cause"] or "STALL" in event["cause"]
    assert not fly.is_eligible_to_reproduce(current_time=time)
