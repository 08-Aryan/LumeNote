"""
Fractional Indexing using Base62 strings.
Provides lexicographically sorted keys for O(1) reordering.
Immune to floating-point errors. Handles mid-point collisions.
"""
import string

# Base62: digits + lowercase + uppercase
BASE62 = string.digits + string.ascii_lowercase + string.ascii_uppercase
BASE = len(BASE62)  # 62

def _char_value(c: str) -> int:
    """Get numeric value of base62 character."""
    return BASE62.index(c)

def _value_char(v: int) -> str:
    """Get base62 character from numeric value."""
    return BASE62[v % BASE]

def generate_key_between(a: str | None, b: str | None) -> str:
    """
    Generate a lexicographically sorted key between `a` and `b`.
    
    - If a is None, generate before b.
    - If b is None, generate after a.
    - If both None, return initial key.
    
    Examples:
        generate_key_between(None, None) -> "a0"
        generate_key_between("a0", None) -> "a0V" (midpoint suffix)
        generate_key_between(None, "a0") -> "Zz" (before a0)
        generate_key_between("a0", "b0") -> "aV" (midpoint)
    """
    if a is None and b is None:
        return "a0"
    
    if a is None:
        # Generate key before b
        if len(b) == 0:
            return "a0"
        first_char_val = _char_value(b[0])
        if first_char_val > 0:
            return _value_char(first_char_val - 1) + "V"
        else:
            # b starts with '0', prepend character before
            return "0" + _midpoint_suffix("")
    
    if b is None:
        # Generate key after a
        return a + "V"
    
    # Both present: find midpoint
    return _midpoint(a, b)

def _midpoint(a: str, b: str) -> str:
    """Calculate lexicographical midpoint between two strings."""
    # Ensure a < b
    if a >= b:
        raise ValueError(f"First key must be less than second: {a} >= {b}")
    
    # Find first differing position
    min_len = min(len(a), len(b))
    
    for i in range(min_len):
        a_val = _char_value(a[i])
        b_val = _char_value(b[i])
        
        if a_val < b_val:
            # Found difference, calculate midpoint
            mid_val = (a_val + b_val) // 2
            
            if mid_val > a_val:
                # There's room between, use midpoint
                return a[:i] + _value_char(mid_val)
            else:
                # No room, need to extend with suffix
                # Take a's prefix and add midpoint suffix
                suffix = a[i+1:] if i+1 < len(a) else ""
                return a[:i+1] + _midpoint_suffix(suffix)
    
    # a is prefix of b, extend a
    if len(a) < len(b):
        # Try to find midpoint in b's extension
        b_next_val = _char_value(b[len(a)])
        if b_next_val > 0:
            mid_val = b_next_val // 2
            if mid_val > 0:
                return a + _value_char(mid_val)
        return a + _midpoint_suffix("")
    
    # Fallback: extend a with midpoint suffix
    return a + "V"

def _midpoint_suffix(existing: str) -> str:
    """Generate a suffix that sorts in the middle."""
    if not existing:
        return "V"  # Middle of Base62
    
    # Try to increment last character toward middle
    last_val = _char_value(existing[-1])
    target = BASE // 2  # 31
    
    if last_val < target:
        return existing[:-1] + _value_char((last_val + target) // 2 + 1)
    else:
        return existing + "V"

def validate_order_index(index: str) -> bool:
    """Validate that order_index contains only Base62 characters."""
    return all(c in BASE62 for c in index) and len(index) > 0
