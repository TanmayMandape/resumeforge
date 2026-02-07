import re

# Common stopwords to filter out
STOPWORDS = {
    'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
    'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
    'could', 'should', 'may', 'might', 'must', 'shall', 'can', 'need',
    'dare', 'ought', 'used', 'it', 'its', 'this', 'that', 'these', 'those',
    'i', 'you', 'he', 'she', 'we', 'they', 'what', 'which', 'who', 'whom',
    'when', 'where', 'why', 'how', 'all', 'each', 'every', 'both', 'few',
    'more', 'most', 'other', 'some', 'such', 'no', 'not', 'only', 'own',
    'same', 'so', 'than', 'too', 'very', 'just', 'about', 'after', 'before',
    'between', 'into', 'through', 'during', 'above', 'below', 'up', 'down',
    'out', 'off', 'over', 'under', 'again', 'further', 'then', 'once',
    'here', 'there', 'any', 'etc', 'also', 'our', 'your', 'their',
    'looking', 'seeking', 'hiring', 'join', 'team', 'company', 'role',
    'position', 'opportunity', 'work', 'working', 'job', 'candidate',
    'ideal', 'required', 'requirements', 'qualifications', 'skills',
    'experience', 'years', 'year', 'ability', 'able', 'strong', 'good',
    'excellent', 'proficient', 'familiar', 'knowledge', 'understanding'
}

def tokenize(text: str) -> list[str]:
    """Tokenizes text into words, removing punctuation."""
    if not text:
        return []
    
    # Split on whitespace and punctuation, keeping compound words
    # Python equivalent of the JS regex logic
    text = text.lower()
    text = re.sub(r'[^\w\s\-\.#\+]', ' ', text)
    tokens = [t for t in re.split(r'\s+', text) if len(t) > 1]
    return tokens

def remove_stopwords(tokens: list[str]) -> list[str]:
    """Removes stopwords from token list."""
    return [t for t in tokens if t.lower() not in STOPWORDS]

def normalize_text(text: str) -> str:
    """Simple text normalization"""
    return text.strip() if text else ""
