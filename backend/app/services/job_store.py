import uuid
import datetime
from typing import Dict, Any, Optional

class JobStore:
    def __init__(self):
        self._jobs: Dict[str, Any] = {}

    def create_job(self) -> str:
        job_id = str(uuid.uuid4())
        self._jobs[job_id] = {
            "id": job_id,
            "status": "processing",
            "created_at": datetime.datetime.utcnow().isoformat(),
            "mto": None,
            "error": None,
            "image_data": None,
            "image_mime": None
        }
        return job_id

    def get_job(self, job_id: str) -> Optional[Dict[str, Any]]:
        return self._jobs.get(job_id)

    def update_job(self, job_id: str, updates: Dict[str, Any]):
        if job_id in self._jobs:
            self._jobs[job_id].update(updates)

job_store = JobStore()
