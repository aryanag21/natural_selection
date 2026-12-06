"""FastAPI Entry Point for Natural Selection Simulator.
"""
import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from backend.api import router as api_router
from backend.websocket import router as ws_router
from backend.simulation_manager import SimulationManager

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("main")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Start background simulation loop
    logger.info("Initializing Simulation Engine and background loop...")
    manager = SimulationManager.get_instance()
    await manager.start_loop()
    yield
    # Shutdown: Stop loop
    logger.info("Shutting down background loop...")
    await manager.stop_loop()

app = FastAPI(
    title="Natural Selection – Evolutionary Fly Simulator",
    description="Locally hosted artificial-life evolutionary ecosystem with 3D flight physics and genetics.",
    version="0.1.0",
    lifespan=lifespan
)

# CORS middleware for local frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Routers
app.include_router(api_router)
app.include_router(ws_router)

# Mount frontend static files if built
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))
if os.path.exists(frontend_dist):
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")
