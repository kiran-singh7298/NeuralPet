from datetime import datetime
from typing import Optional, Literal

from pydantic import BaseModel, Field, ConfigDict


CareType = Literal[
    "vaccination",
    "deworming",
    "health_check",
    "brushing",
    "bathing",
    "teeth_cleaning",
    "nail_trimming"
]


class HealthCareRequest(BaseModel):

    care_type: CareType

    notes: Optional[str] = Field(
        default=None,
        max_length=500
    )


class HealthRecordResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    record_id: int
    pet_id: int
    care_type: str
    care_name: str

    description: Optional[str] = None

    health_before: Optional[int] = None
    health_after: Optional[int] = None

    experience_earned: int = 0

    performed_at: datetime
    next_due_at: Optional[datetime] = None
    notes: Optional[str] = None


class CareScheduleResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    schedule_id: int
    pet_id: int
    care_type: str
    care_name: str
    due_at: datetime

    completed_at: Optional[datetime] = None

    status: str
    reminder_enabled: bool
    created_at: datetime


class HealthCareResponse(BaseModel):

    success: bool
    message: str
    record: HealthRecordResponse

    health: int
    cleanliness: int
    happiness: int
    experience_earned: int


class HealthHistoryResponse(BaseModel):

    success: bool
    total_records: int
    records: list[HealthRecordResponse]


class CareScheduleListResponse(BaseModel):

    success: bool
    total_schedules: int
    schedules: list[CareScheduleResponse]