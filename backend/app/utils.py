import hashlib
import os

def calculate_file_hash(file_path: str) -> str:
    """Calculate the MD5 hash of a file."""
    if not os.path.exists(file_path):
        return ""
    
    hasher = hashlib.md5()
    with open(file_path, 'rb') as f:
        # Read the file in chunks to handle very large files efficiently
        for chunk in iter(lambda: f.read(4096), b""):
            hasher.update(chunk)
            
    return hasher.hexdigest()
