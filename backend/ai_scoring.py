from difflib import SequenceMatcher
from typing import Any

try:
    from rapidfuzz import fuzz as _rapidfuzz_fuzz
except ImportError:
    _rapidfuzz_fuzz = None


def _normalize(text: str) -> str:
    """Collapse whitespace and lowercase text for consistent fuzzy matching."""
    return " ".join((text or "").strip().lower().split())


def _similarity_score(left: str, right: str) -> float:
    """Return token-order-tolerant similarity on a 0-100 scale."""
    norm_left = _normalize(left)
    norm_right = _normalize(right)
    if not norm_left or not norm_right:
        return 0.0

    if _rapidfuzz_fuzz is not None:
        return float(_rapidfuzz_fuzz.token_sort_ratio(norm_left, norm_right))

    raw_ratio = SequenceMatcher(None, norm_left, norm_right).ratio() * 100.0
    sorted_left = " ".join(sorted(norm_left.split()))
    sorted_right = " ".join(sorted(norm_right.split()))
    sorted_ratio = SequenceMatcher(None, sorted_left, sorted_right).ratio() * 100.0
    return max(raw_ratio, sorted_ratio)


def check_fuzzy_duplicate(
    new_org: str,
    new_contact: str,
    existing_leads: list[dict[str, Any]],
    threshold: int = 82,
) -> tuple[bool, str]:
    """Check whether a new lead closely duplicates an existing CRM lead."""
    best_match: dict[str, Any] | None = None
    best_score = -1.0
    best_org_sim = 0.0
    best_contact_sim = 0.0

    for lead in existing_leads:
        existing_org = str(lead.get("organization_name", ""))
        existing_contact = str(lead.get("contact_person", ""))

        org_sim = _similarity_score(new_org, existing_org)
        contact_sim = _similarity_score(new_contact, existing_contact)

        is_match = org_sim >= threshold or (org_sim >= 70 and contact_sim >= 85)
        if is_match:
            combined = org_sim + (0.25 * contact_sim)
            if combined > best_score:
                best_score = combined
                best_match = lead
                best_org_sim = org_sim
                best_contact_sim = contact_sim

    if best_match is not None:
        lead_id = best_match.get("id", "UNKNOWN")
        matched_org = best_match.get("organization_name", "")
        reason = (
            f"Duplicate match with {lead_id} ('{matched_org}') — "
            f"organization similarity {best_org_sim:.1f}%, "
            f"contact similarity {best_contact_sim:.1f}%."
        )
        return True, reason

    return False, "No duplicate record found."


def validate_and_calibrate_score(lead_data: dict[str, Any]) -> dict[str, Any]:
    """Recalculate qualification_score from score_breakdown and calibrate priority and stalled status."""
    breakdown = lead_data.get("score_breakdown", [])
    raw_total = sum(int(item.get("points", 0)) for item in breakdown)
    exact_total = max(0, min(100, raw_total))

    lead_data["qualification_score"] = exact_total

    if exact_total >= 75:
        lead_data["priority"] = "High"
    elif exact_total >= 45:
        lead_data["priority"] = "Medium"
    else:
        lead_data["priority"] = "Low"

    if int(lead_data.get("days_inactive", 0)) > 14:
        lead_data["is_stalled"] = True

    return lead_data


if __name__ == "__main__":
    sample_existing_leads = [
        {
            "id": "LD-1001",
            "organization_name": "Manipal Comprehensive Cancer Centre Bengaluru",
            "contact_person": "Dr. Rajeshwari Rao",
        },
        {
            "id": "LD-1002",
            "organization_name": "Narayana Heart & Vascular Institute",
            "contact_person": "Dr. Suresh Bhat",
        },
        {
            "id": "LD-1003",
            "organization_name": "Malnad Molecular Diagnostics",
            "contact_person": "Ananya Jois",
        },
    ]

    # 1. Near-duplicate hospital names with different word ordering / suffixes
    is_dup_reordered, reason_reordered = check_fuzzy_duplicate(
        new_org="Bengaluru Cancer Centre Manipal Comprehensive",
        new_contact="Dr. R. Rao",
        existing_leads=sample_existing_leads,
    )
    print("Test 1a (Reordered org):", is_dup_reordered, "->", reason_reordered)
    assert is_dup_reordered is True
    assert "LD-1001" in reason_reordered

    is_dup_combo, reason_combo = check_fuzzy_duplicate(
        new_org="Narayana Heart Vascular Clinic",
        new_contact="Dr. Suresh Bhat",
        existing_leads=sample_existing_leads,
    )
    print("Test 1b (Org >=70 & Contact >=85):", is_dup_combo, "->", reason_combo)
    assert is_dup_combo is True
    assert "LD-1002" in reason_combo

    # 2. Non-duplicate lead
    is_dup_clean, reason_clean = check_fuzzy_duplicate(
        new_org="Kasturba Coastal Pediatric Hospital Mangaluru",
        new_contact="Dr. Vivek Pai",
        existing_leads=sample_existing_leads,
    )
    print("Test 2 (Non-duplicate):", is_dup_clean, "->", reason_clean)
    assert is_dup_clean is False
    assert reason_clean == "No duplicate record found."

    # 3. Mismatched score_breakdown vs qualification_score, priority calibration, and stalled check
    uncalibrated_lead = {
        "id": "LD-1099",
        "organization_name": "Cauvery Specialty Heart Clinic",
        "qualification_score": 95,
        "priority": "High",
        "days_inactive": 18,
        "is_stalled": False,
        "score_breakdown": [
            {"factor": "Specialty Clinic Fit", "points": 22},
            {"factor": "Moderate Deal Value", "points": 18},
            {"factor": "Contact Engagement", "points": 14},
            {"factor": "Early Evaluation Stage", "points": 10},
        ],
    }
    calibrated = validate_and_calibrate_score(uncalibrated_lead)
    print("Test 3 (Calibrated lead):", calibrated)
    assert calibrated["qualification_score"] == 64
    assert calibrated["priority"] == "Medium"
    assert calibrated["is_stalled"] is True

    # 4. Score clamping upper bound test
    over_scored = {
        "qualification_score": 80,
        "priority": "Medium",
        "days_inactive": 3,
        "is_stalled": False,
        "score_breakdown": [
            {"factor": "A", "points": 60},
            {"factor": "B", "points": 55},
        ],
    }
    calibrated_over = validate_and_calibrate_score(over_scored)
    assert calibrated_over["qualification_score"] == 100
    assert calibrated_over["priority"] == "High"
    assert calibrated_over["is_stalled"] is False

    print("ALL ai_scoring.py TESTS PASSED!")
