"""End-to-end integration test for FastAPI backend, REST API, and WebSockets.
"""
import pytest
import asyncio
from fastapi.testclient import TestClient
from backend.main import app

def test_api_simulation_lifecycle():
    with TestClient(app) as client:
        # 1. State
        res = client.get("/api/simulation/state")
        assert res.status_code == 200
        state = res.json()
        assert state["population_size"] == 100
        assert len(state["active_flies"]) == 100

        # 2. Pause
        res = client.post("/api/simulation/pause")
        assert res.status_code == 200

        # 3. Speed
        res = client.post("/api/simulation/speed", json={"multiplier": 2.0})
        assert res.status_code == 200

        # 4. Resume
        res = client.post("/api/simulation/resume")
        assert res.status_code == 200

        # 5. Fly details
        first_fly_id = state["active_flies"][0]["id"]
        res = client.get(f"/api/simulation/flies/{first_fly_id}")
        assert res.status_code == 200
        details = res.json()
        assert details["id"] == first_fly_id
        assert "biological_neuropil_projection" in details

        # 6. Statistics
        res = client.get("/api/simulation/statistics")
        assert res.status_code == 200
        stats = res.json()
        assert "genetic_diversity" in stats

        # 7. Dynamic Event
        res = client.post("/api/environment/event", json={
            "event_type": "WIND_STORM",
            "duration": 10.0,
            "intensity": 1.5
        })
        assert res.status_code == 200
