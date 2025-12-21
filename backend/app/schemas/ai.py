from pydantic import BaseModel, Field
from typing import List
import json
import re

class KeyDefinition(BaseModel):
    term: str
    definition: str = Field(alias="def")
    
    model_config = {"populate_by_name": True}

class Formula(BaseModel):
    name: str
    latex: str

class QAInstance(BaseModel):
    q: str
    a: str

class AIChapterSummary(BaseModel):
    """
    AI-generated chapter summary with partial success handling.
    """
    title: str = "Untitled"
    key_definitions: List[KeyDefinition] = []
    formulas: List[Formula] = []
    short_notes: List[str] = []
    qa: List[QAInstance] = []

    model_config = {"populate_by_name": True}

    @classmethod
    def from_raw_response(cls, raw_text: str) -> tuple["AIChapterSummary", List[str]]:
        """
        Parse AI response with partial success handling.
        Returns (parsed_summary, list_of_errors).
        """
        errors: List[str] = []
        data: dict = {}
        
        # Try to extract JSON from response (may be wrapped in markdown code blocks)
        json_match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', raw_text)
        json_str = json_match.group(1) if json_match else raw_text
        
        try:
            data = json.loads(json_str)
        except json.JSONDecodeError as e:
            errors.append(f"JSON parse error: {str(e)}")
            # Attempt field-by-field regex extraction
            data = cls._extract_fields_fallback(raw_text, errors)
        
        # Validate and create instance with defaults for missing fields
        try:
            instance = cls.model_validate(data)
        except Exception as e:
            errors.append(f"Validation error: {str(e)}")
            instance = cls()
        
        return instance, errors
    
    @classmethod
    def _extract_fields_fallback(cls, raw_text: str, errors: List[str]) -> dict:
        """Fallback extraction when JSON parsing fails."""
        data = {}
        
        # Try to extract title
        title_match = re.search(r'"title"\s*:\s*"([^"]+)"', raw_text)
        if title_match:
            data["title"] = title_match.group(1)
        else:
            errors.append("Could not extract title")
        
        # Try to extract short_notes array
        notes_match = re.search(r'"short_notes"\s*:\s*\[([\s\S]*?)\]', raw_text)
        if notes_match:
            try:
                notes_str = "[" + notes_match.group(1) + "]"
                data["short_notes"] = json.loads(notes_str)
            except:
                errors.append("Could not parse short_notes")
        
        return data
