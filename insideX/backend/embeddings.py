import pathway as pw
from pathway.xpacks.llm import embedders
from pathway.io.python import ConnectorObserver

# Configure Pathway embedder
_embedder = embedders.SentenceTransformerEmbedder(model="BAAI/bge-small-en-v1.5")

class _Schema(pw.Schema):
    txt: str


class _VecObserver(ConnectorObserver):
    def __init__(self):
        self.buffer = []

    def on_change(self, key, row, time, is_addition):
        try:
            if is_addition and "vec" in row and row["vec"] is not None:
                self.buffer.append(row["vec"])
        except Exception:
            pass

    def on_error(self, error: Exception):
        pass

    def on_completed(self):
        pass


def embed_text(text: str):
    """Return dense vector for given text using Pathway embedder (as Python list)."""
    # Build a single-row table
    t = pw.debug.table_from_rows(schema=_Schema, rows=[(text,)])
    # Apply embedder; result is a vector per row
    out = t.select(vec=_embedder(pw.this.txt))

    observer = _VecObserver()
    pw.io.python.write(out, observer)
    pw.run()

    if not observer.buffer:
        return []
    vec = observer.buffer[-1]
    return list(vec) if not isinstance(vec, list) else vec
