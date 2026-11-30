"""Standalone fuzzy deduplication and score calibration utilities for PharmaLead AI."""

from difflib import SequenceMatcher

try:
    from rapidfuzz import fuzz

    _HAS_RAPIDFUZZ = True
except ImportError:
    fuzz = None  # type: ignore[assignment]
    _HAS_RAPIDFUZZ = False


def _normalize_text(text: str | None) -> str:
    """Normalize casing and collapse internal/surrounding whitespace."""
    if not text:
        return ""
    return " ".join(str(text).strip().lower().split())


def _compute_similarity(first: str | None, second: str | None) -> float:
    """Compute token-sorted similarity ratio on a 0-100 scale."""
    norm_first = _normalize_text(first)
    norm_second = _normalize_text(second)
    if not norm_first or not norm_second:
        return 0.0

    if _HAS_RAPIDFUZZ and fuzz is not None:
        return float(fuzz.token_sort_ratio(norm_first, norm_second))

    sorted_first = " ".join(sorted(norm_first.split()))
    sorted_second = " ".join(sorted(norm_second.split()))
    return SequenceMatcher(None, sorted_first, sorted_second).ratio() * 100.0


def check_fuzzy_duplicate(
    new_org: str,
    new_contact: str,
    existing_leads: list[dict],
    threshold: int = 82,
) -> tuple[bool, str]:
    """Detect whether a lead matches an existing lead by organization or contact similarity.

    Returns ``(True, reason_string)`` if organization similarity >= ``threshold`` or if
    organization similarity >= 70 and contact similarity >= 85; otherwise returns
    ``(False, "No duplicate record found.")``.
    """
    best_match: tuple[float, float, dict] | None = None

    for lead in existing_leads:
        lead_org = lead.get("organization_name") or ""
        lead_contact = lead.get("contact_person") or ""

        org_similarity = _compute_similarity(new_org, lead_org)
        contact_similarity = _compute_similarity(new_contact, lead_contact)

        is_org_match = org_similarity >= threshold
        is_combined_match = org_similarity >= 70 and contact_similarity >= 85

        if is_org_match or is_combined_match:
            if best_match is None or (org_similarity, contact_similarity) > (
                best_match[0],
                best_match[1],
            ):
                best_match = (org_similarity, contact_similarity, lead)

    if best_match is not None:
        org_similarity, contact_similarity, matched_lead = best_match
        lead_id = matched_lead.get("id", "UNKNOWN")
        matched_org = matched_lead.get("organization_name", "")

        if org_similarity >= threshold:
            reason = (
                f"Potential duplicate of lead {lead_id} ('{matched_org}') "
                f"with {org_similarity:.1f}% organization similarity."
            )
        else:
            reason = (
                f"Potential duplicate of lead {lead_id} ('{matched_org}') "
                f"with {org_similarity:.1f}% organization similarity and "
                f"{contact_similarity:.1f}% contact similarity."
            )
        return True, reason

    return False, "No duplicate record found."


def validate_and_calibrate_score(lead_data: dict) -> dict:
    """Recalculate qualification_score, priority, and stalled status from lead_data."""
    score_breakdown = lead_data.get("score_breakdown") or []
    exact_total = sum(int(item.get("points", 0)) for item in score_breakdown)
    exact_total = max(0, min(100, exact_total))

    lead_data["qualification_score"] = exact_total

    if exact_total >= 75:
        lead_data["priority"] = "High"
    elif 45 <= exact_total < 75:
        lead_data["priority"] = "Medium"
    else:
        lead_data["priority"] = "Low"

    if (lead_data.get("days_inactive") or 0) > 14:
        lead_data["is_stalled"] = True

    return lead_data


if __name__ == "__main__":
    sample_leads = [
        {
            "id": "LD-1001",
            "organization_name": "Apollo Hospitals Bengaluru",
            "contact_person": "Dr. Rajeshwari Rao",
        },
        {
            "id": "LD-1002",
            "organization_name": "Narayana Health City",
            "contact_person": "Dr. Suresh Menon",
        },
    ]

    # 1. Near-duplicate hospital names with different word ordering and suffixes
    is_dup_order, reason_order = check_fuzzy_duplicate(
        new_org="  bengaluru  apollo   hospital ",
        new_contact="Different Contact",
        existing_leads=sample_leads,
    )
    print(f"Word-order/suffix test -> {is_dup_order}: {reason_order}")
    assert is_dup_order is True
    assert "LD-1001" in reason_order
    assert "Apollo Hospitals Bengaluru" in reason_order

    # Combined org (>= 70, < 82) + contact (>= 85) duplicate check
    is_dup_combined, reason_combined = check_fuzzy_duplicate(
        new_org="Apollo Health Bengaluru",
        new_contact="Rajeshwari Rao",
        existing_leads=sample_leads,
    )
    print(f"Org+contact combined test -> {is_dup_combined}: {reason_combined}")
    assert is_dup_combined is True
    assert "LD-1001" in reason_combined
    assert "contact similarity" in reason_combined

    # 2. Non-duplicate lead
    is_dup_none, reason_none = check_fuzzy_duplicate(
        new_org="Fortis Escorts Heart Institute",
        new_contact="Dr. Amitabh Verma",
        existing_leads=sample_leads,
    )
    print(f"Non-duplicate test -> {is_dup_none}: {reason_none}")
    assert is_dup_none is False
    assert reason_none == "No duplicate record found."

    # 3. Mismatched score_breakdown vs initial qualification_score & priority
    uncalibrated_lead = {
        "id": "LD-1003",
        "organization_name": "KMC Hospital Mangaluru",
        "qualification_score": 52,  # Deliberately wrong (actual sum = 82)
        "priority": "Medium",  # Deliberately wrong (should be High)
        "days_inactive": 18,
        "is_stalled": False,
        "score_breakdown": [
            {"factor": "Budget Confirmed", "points": 30},
            {"factor": "Decision Maker Engaged", "points": 27},
            {"factor": "Urgent Oncology Need", "points": 25},
        ],
    }
    calibrated = validate_and_calibrate_score(uncalibrated_lead)
    print(
        "Calibration test -> "
        f"score={calibrated['qualification_score']}, "
        f"priority={calibrated['priority']}, "
        f"is_stalled={calibrated['is_stalled']}"
    )
    assert calibrated["qualification_score"] == 82
    assert calibrated["priority"] == "High"
    assert calibrated["is_stalled"] is True

    # Boundary & clamping verification
    clamped_lead = validate_and_calibrate_score(
        {
            "qualification_score": 90,
            "priority": "High",
            "days_inactive": 5,
            "is_stalled": False,
            "score_breakdown": [
                {"factor": "Initial Inquiry", "points": 45},
            ],
        }
    )
    assert clamped_lead["qualification_score"] == 45
    assert clamped_lead["priority"] == "Medium"
    assert clamped_lead["is_stalled"] is False

    print("All ai_scoring.py self-tests passed.")
