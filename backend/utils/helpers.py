import re

def clean_text(text):
    if not text:
        return ""
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def tokenize(text):
    if not text:
        return []
    # Simple word tokenization
    return re.findall(r'\b\w+\b', text.lower())

def extract_metrics(text):
    if not text:
        return []
    # Find percentages, dollar amounts, and large numbers
    metrics = re.findall(r'\d+%|\$\d+(?:\.\d+)?[kKmM]?|\d+\+', text)
    return metrics
