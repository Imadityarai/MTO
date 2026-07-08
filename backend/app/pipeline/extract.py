import os
import io
import base64
from google import genai
from pydantic import BaseModel
from typing import List, Optional
from PIL import Image
import pdf2image

from ..models.mto import MTOResponse, DrawingMeta, MTOItem, MTOSummary
from .prompt import MTO_EXTRACTION_PROMPT

def _get_mock_mto() -> MTOResponse:
    return MTOResponse(
        drawing_meta=DrawingMeta(
            drawing_no="MOCK-DWG-001",
            revision="0",
            line_number="2-P-1001-A1A",
            material_class="A1A",
            nps="2\"",
            service="Process (Mock - No API Key)"
        ),
        items=[
            MTOItem(item_no=1, description="PIPE, SMLS, A106 GR B", nps="2\"", qty=12.5, unit="m", material="A106-B", category="PIPE"),
            MTOItem(item_no=2, description="ELBOW 90DEG LR, BW", nps="2\"", qty=4, unit="EA", material="A234-WPB", category="FITTING"),
            MTOItem(item_no=3, description="FLANGE, WN, 150# RF", nps="2\"", qty=2, unit="EA", material="A105", category="FLANGE"),
            MTOItem(item_no=4, description="GATE VALVE, 150# RF", nps="2\"", qty=1, unit="EA", material="A216-WCB", category="VALVE"),
        ],
        summary=MTOSummary(
            total_pipe_length_m=12.5,
            fittings=4,
            flanges=2,
            valves=1,
            gaskets=2,
            bolt_sets=2,
            field_welds=8
        )
    )

def process_file_to_image(file_bytes: bytes, filename: str) -> Image.Image:
    if filename.lower().endswith(".pdf"):
        images = pdf2image.convert_from_bytes(file_bytes, first_page=1, last_page=1)
        if not images:
            raise ValueError("Could not extract image from PDF")
        return images[0]
    return Image.open(io.BytesIO(file_bytes))

def extract_mto(image_bytes: bytes, filename: str) -> MTOResponse:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("No GEMINI_API_KEY found, using mock data")
        return _get_mock_mto()

    try:
        client = genai.Client(api_key=api_key)
        
        img = process_file_to_image(image_bytes, filename)
        
        # Convert to RGB to avoid "cannot write mode RGBA as JPEG" error
        if img.mode in ("RGBA", "P"):
            img = img.convert("RGB")
            
        # Convert to bytes for Gemini
        img_byte_arr = io.BytesIO()
        img.save(img_byte_arr, format='JPEG')
        img_bytes = img_byte_arr.getvalue()
        
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=[
                MTO_EXTRACTION_PROMPT,
                genai.types.Part.from_bytes(data=img_bytes, mime_type='image/jpeg')
            ],
            config=genai.types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=MTOResponse,
            ),
        )
        
        if response.text:
            return MTOResponse.model_validate_json(response.text)
        else:
            raise ValueError("Empty response from Gemini")
            
    except Exception as e:
        print(f"Error calling Gemini: {e}")
        return _get_mock_mto()
