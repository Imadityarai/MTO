from pydantic import BaseModel, Field
from typing import List

class DrawingMeta(BaseModel):
    drawing_no: str = Field(default="", description="Drawing Number")
    revision: str = Field(default="", description="Revision")
    line_number: str = Field(default="", description="Line Number")
    material_class: str = Field(default="", description="Material Class / Piping Spec")
    nps: str = Field(default="", description="Nominal Pipe Size (NPS)")
    service: str = Field(default="", description="Fluid Service")

class MTOItem(BaseModel):
    item_no: int = Field(description="Item number or PT No")
    description: str = Field(description="Full item description")
    nps: str = Field(description="Nominal Pipe Size")
    qty: float = Field(description="Quantity (length for pipe, count for others)")
    unit: str = Field(description="Unit of measurement (m, EA)")
    material: str = Field(default="", description="Material grade/standard")
    category: str = Field(description="Category: PIPE, FITTING, FLANGE, VALVE, BOLT, GASKET, MISC")
    remarks: str = Field(default="")

class MTOSummary(BaseModel):
    total_pipe_length_m: float = 0.0
    fittings: int = 0
    flanges: int = 0
    valves: int = 0
    gaskets: int = 0
    bolt_sets: int = 0
    field_welds: int = 0

class MTOResponse(BaseModel):
    drawing_meta: DrawingMeta
    items: List[MTOItem]
    summary: MTOSummary
