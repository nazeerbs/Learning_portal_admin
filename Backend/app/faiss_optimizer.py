# Backend/faiss_optimizer.py
import numpy as np
import faiss
import os
import pickle

class FaissOptimizer:
    def __init__(self, dim: int, use_gpu: bool = False, index_type: str = None, nlist: int = None, m_pq: int = 64):
        self.dim = dim
        self.use_gpu = use_gpu
        self.index_type = index_type
        self.nlist = nlist
        self.m_pq = m_pq
        self.index = None
        self.trained = False
        self.id_map = None  # Map FAISS internal IDs to DB IDs

    def _create_index(self, num_vectors):
        metric = faiss.METRIC_L2

        # Automatically select index type
        if num_vectors < 1000:
            self.index_type = "FLAT"
        elif self.index_type is None:
            self.index_type = "IVF_PQ"

        # Auto set nlist for IVF
        if self.nlist is None:
            self.nlist = max(1, int(np.sqrt(num_vectors)))

        # Create FAISS index
        if self.index_type == "FLAT":
            self.index = faiss.IndexFlatL2(self.dim)
            self.trained = True
        elif self.index_type == "IVF_FLAT":
            quantizer = faiss.IndexFlatL2(self.dim)
            self.index = faiss.IndexIVFFlat(quantizer, self.dim, self.nlist, metric)
        elif self.index_type == "IVF_PQ":
            quantizer = faiss.IndexFlatL2(self.dim)
            self.index = faiss.IndexIVFPQ(quantizer, self.dim, self.nlist, self.m_pq, 8)
        else:
            raise ValueError(f"Unknown index_type: {self.index_type}")

        if self.use_gpu:
            try:
                res = faiss.StandardGpuResources()
                self.index = faiss.index_cpu_to_gpu(res, 0, self.index)
            except Exception:
                print("⚠️ GPU not available, using CPU fallback.")

    def train(self, vectors: np.ndarray):
        if self.index is None:
            self._create_index(vectors.shape[0])
        if not self.trained and hasattr(self.index, "train"):
            print(f"Training FAISS index with {vectors.shape[0]} vectors...")
            self.index.train(vectors.astype(np.float32))
            self.trained = True

    def add_vectors(self, vectors: np.ndarray, ids: np.ndarray):
        # Store ID mapping
        self.id_map = {i: db_id for i, db_id in enumerate(ids)}

        if hasattr(self.index, "add_with_ids"):
            try:
                self.index.add_with_ids(vectors.astype(np.float32), ids.astype(np.int64))
                print(f"✅ Added {len(vectors)} vectors with IDs to FAISS index")
            except RuntimeError:
                print("⚠️ add_with_ids not supported — falling back to add() without IDs")
                self.index.add(vectors.astype(np.float32))
        else:
            self.index.add(vectors.astype(np.float32))
            print(f"✅ Added {len(vectors)} vectors to FAISS index (no IDs stored)")

    def optimize(self, vectors: np.ndarray, ids: np.ndarray, output_dir: str = "vector_index"):
        os.makedirs(output_dir, exist_ok=True)
        self.train(vectors)
        self.add_vectors(vectors, ids)

        # Save index
        index_path = os.path.join(output_dir, "faiss_index.bin")
        faiss.write_index(self.index, index_path)
        print(f"📦 Saved FAISS index to: {index_path}")

        # Save ID map
        id_map_path = os.path.join(output_dir, "id_map.pkl")
        with open(id_map_path, "wb") as f:
            pickle.dump(self.id_map, f)
        print(f"📦 Saved ID map to: {id_map_path}")

        return index_path, id_map_path

    def load(self, index_file: str, id_map_file: str):
        self.index = faiss.read_index(index_file)
        self.trained = True
        with open(id_map_file, "rb") as f:
            self.id_map = pickle.load(f)
        print(f"✅ Loaded FAISS index and ID map from disk")

    def search(self, query: np.ndarray, k: int = 5):
        query = query.astype(np.float32)
        distances, indices = self.index.search(query, k)

        # Map internal IDs to DB IDs
        if self.id_map:
            indices_mapped = np.vectorize(lambda x: self.id_map.get(x, -1))(indices)
        else:
            indices_mapped = indices
        return distances, indices_mapped
