from ..models.mto import MTOResponse, MTOSummary

def validate_and_derive(mto: MTOResponse) -> MTOResponse:
    summary = MTOSummary()
    for item in mto.items:
        if item.category == "PIPE":
            summary.total_pipe_length_m += item.qty
        elif item.category == "FITTING":
            summary.fittings += int(item.qty)
        elif item.category == "FLANGE":
            summary.flanges += int(item.qty)
        elif item.category == "VALVE":
            summary.valves += int(item.qty)
        elif item.category == "GASKET":
            summary.gaskets += int(item.qty)
        elif item.category == "BOLT":
            summary.bolt_sets += int(item.qty)
            
    # Derive missing gaskets/bolts from flanges/valves if not explicitly listed
    if summary.gaskets == 0 and (summary.flanges > 0 or summary.valves > 0):
        # A rough rule of thumb for iso derivations
        summary.gaskets = summary.flanges + (summary.valves * 2)
        
    if summary.bolt_sets == 0 and summary.gaskets > 0:
        summary.bolt_sets = summary.gaskets
        
    mto.summary = summary
    return mto
