# backend/routers/vector_routes.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import numpy as np
from app.faiss_optimizer import FaissOptimizer



router = APIRouter(prefix="/vectors", tags=["Vector Optimization"])

class OptimizeRequest(BaseModel):
    dim: int
    n_vectors: int = 10000
    use_gpu: bool = False
    index_type: str = "IVF_PQ"
    nlist: int = 1024
    m_pq: int = 32

@router.post("/optimize_vectors")
def optimize_vectors(req: OptimizeRequest):
    """
    Dynamically optimizes a FAISS index for fast retrieval.
    Generates random vectors for demo, but replace this part
    with your actual DB vector fetch logic.
    """
    try:
        # Replace this block with real DB fetch
        vectors = np.random.randn(req.n_vectors, req.dim).astype(np.float32)
        ids = np.arange(req.n_vectors)

        optimizer = FaissOptimizer(
            dim=req.dim,
            use_gpu=req.use_gpu,
            index_type=req.index_type,
            nlist=req.nlist,
            m_pq=req.m_pq
        )

        index_path = optimizer.optimize(vectors, ids)
        return {"message": "FAISS optimization completed", "index_path": index_path}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
