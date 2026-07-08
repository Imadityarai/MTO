export interface UploadResponse {
  job_id: string;
}

export interface JobStatusResponse {
  id: string;
  status: "processing" | "completed" | "error";
  mto?: any;
  error?: string;
}

export async function uploadDrawing(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/mto/upload", {
    method: "POST",
    body: formData,
  });

  const text = await res.text();

  if (!res.ok) {
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = {};
    }
    throw new Error(data.error || `Upload failed: ${res.status} ${res.statusText}`);
  }

  try {
    const data: UploadResponse = JSON.parse(text);
    return data.job_id;
  } catch (err) {
    console.error("Failed to parse JSON response:", text.slice(0, 100));
    throw new Error("Received invalid response from server");
  }
}

export async function checkJobStatus(jobId: string): Promise<JobStatusResponse> {
  const res = await fetch(`/api/mto/${jobId}`);
  const text = await res.text();
  
  if (!res.ok) {
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = {};
    }
    throw new Error(data.error || `Failed to fetch job status: ${res.status} ${res.statusText}`);
  }
  
  try {
    return JSON.parse(text);
  } catch (err) {
    console.error("Failed to parse JSON response:", text.slice(0, 100));
    throw new Error("Received invalid response from server");
  }
}
