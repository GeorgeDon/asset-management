from fastapi import APIRouter

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.get("/")
async def list_reports():
    return {"message": "list reports endpoint"}


@router.get("/{report_id}")
async def get_report(report_id: int):
    return {"message": f"get report {report_id} endpoint"}


@router.post("/")
async def create_report():
    return {"message": "create report endpoint"}


@router.get("/{report_id}/download")
async def download_report(report_id: int):
    return {"message": f"download report {report_id} endpoint"}
