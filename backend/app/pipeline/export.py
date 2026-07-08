import io
import csv
from typing import List, Dict
from ..models.mto import MTOItem

def generate_csv(items: List[MTOItem]) -> str:
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Item No", "Category", "Description", "NPS", 
        "Quantity", "Unit", "Material", "Remarks"
    ])
    for item in items:
        writer.writerow([
            item.item_no,
            item.category,
            item.description,
            item.nps,
            item.qty,
            item.unit,
            item.material,
            item.remarks
        ])
    return output.getvalue()
