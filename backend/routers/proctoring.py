from fastapi import APIRouter, Depends, WebSocket
from pydantic import BaseModel

router = APIRouter(prefix="/proctoring", tags=["Proctoring"])

class ViolationReport(BaseModel):
    assessment_id: int
    violation_type: str # 'tab_switch', 'face_not_detected', 'multiple_faces', 'fullscreen_exit'
    timestamp: str

@router.post("/violations")
def report_violation(report: ViolationReport):
    # In a real app, save this to DB linked to assessment_id
    print(f"VIOLATION REPORTED: {report}")
    return {"status": "recorded"}

@router.websocket("/stream/{assessment_id}")
async def websocket_endpoint(websocket: WebSocket, assessment_id: int):
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            # Handle video frame or status data
            # await websocket.send_text(f"Frame received for {assessment_id}")
            pass
    except Exception as e:
        print(f"WebSocket closed: {e}")
