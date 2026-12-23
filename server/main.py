import logging

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from server.config.settings import settings
from server.config.database import test_connection

from server.routes.auth import router as auth_router
from server.routes.user import router as user_router
from server.routes.pet import router as pet_router
from server.routes.pet_health import router as healthcare_router
from server.routes.inventory import router as inventory_router
from server.routes.care import router as care_router
from server.routes.training import router as training_router
from server.routes.shop import router as shop_router


logger = logging.getLogger(__name__)


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "NeuralPet - An AI-powered virtual pet "
        "that learns from its owner."
    )
)


# =====================================
# CORS CONFIGURATION
# =====================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# =====================================
# REGISTER API ROUTERS
# =====================================

app.include_router(auth_router)
app.include_router(user_router)
app.include_router(pet_router)
app.include_router(healthcare_router)
app.include_router(inventory_router)
app.include_router(care_router)
app.include_router(training_router)
if settings.APP_ENV == "development":
    from server.routes.voice import router as voice_router
    app.include_router(voice_router)
app.include_router(shop_router)


# =====================================
# HOME ENDPOINT
# =====================================

@app.get("/")
def home():

    return {
        "success": True,
        "message": "Welcome to NeuralPet!",
        "version": settings.APP_VERSION
    }


# =====================================
# SERVER HEALTH CHECK
# =====================================

@app.get("/api/health")
def health_check():

    return {
        "success": True,
        "status": "running",
        "application": settings.APP_NAME,
        "environment": settings.APP_ENV
    }


# =====================================
# DATABASE CONNECTION TEST
# =====================================

@app.get("/api/db-test")
def database_test():

    try:

        database_name = test_connection()

        return {
            "success": True,
            "message": "PostgreSQL connected successfully!",
            "database": database_name
        }

    except Exception:

        logger.exception("Database connection failed")

        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )