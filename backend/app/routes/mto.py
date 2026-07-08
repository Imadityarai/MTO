from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import Response, JSONResponse
import threading
import io

from ..services.job_store import job_store
from ..pipeline.extract import extract_mto
from ..pipeline.validate import validate_and_derive
from ..pipeline.export import generate_csv

router = APIRouter()

def process_job_async(job_id: str, file_bytes: bytes, filename: str, mime_type: str):
    try:
        mto = extract_mto(file_bytes, filename)
        mto = validate_and_derive(mto)
        
        job_store.update_job(job_id, {
            "status": "completed",
            "mto": mto.model_dump(),
            "image_data": file_bytes,
            "image_mime": mime_type
        })
    except Exception as e:
        job_store.update_job(job_id, {
            "status": "error",
            "error": str(e)
        })

@router.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    if not file:
        raise HTTPException(status_code=400, detail="No file uploaded")
        
    file_bytes = await file.read()
    if len(file_bytes) > 20 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large")
        
    job_id = job_store.create_job()
    
    # Process asynchronously
    thread = threading.Thread(
        target=process_job_async,
        args=(job_id, file_bytes, file.filename, file.content_type)
    )
    thread.start()
    
    return {"job_id": job_id}

@router.get("/{job_id}")
def get_job(job_id: str):
    job = job_store.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
        
    # Return without the binary image data
    return {
        "id": job["id"],
        "status": job["status"],
        "mto": job["mto"],
        "error": job["error"]
    }

@router.get("/{job_id}/image")
def get_job_image(job_id: str):
    job = job_store.get_job(job_id)
    if not job or not job.get("image_data"):
        raise HTTPException(status_code=404, detail="Image not found")
        
    return Response(content=job["image_data"], media_type=job["image_mime"])

@router.get("/{job_id}/csv")
def get_job_csv(job_id: str):
    job = job_store.get_job(job_id)
    if not job or job["status"] != "completed" or not job["mto"]:
        raise HTTPException(status_code=404, detail="MTO not available for export")
        
    # Convert dict back to MTOItem
    from ..models.mto import MTOItem
    items = [MTOItem(**item) for item in job["mto"]["items"]]
    csv_data = generate_csv(items)
    
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="mto-{job_id}.csv"'}
    )
