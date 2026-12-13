import hashlib
import json
import random
from functools import lru_cache
from pathlib import Path
from threading import Lock
from typing import Literal
from uuid import UUID, uuid4

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from dataset_config import DATASET_CONFIG
from reranker_double import (
    evaluate_feed, get_or_create_vocab_cache, load_database, submodular_rerank,
)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent
resource_locks = {name: Lock() for name in DATASET_CONFIG}


@lru_cache(maxsize=4)
def dataset_resources(dataset):
    config = DATASET_CONFIG[dataset]
    records = load_database(BASE_DIR / config["file"])
    words = config["query_words"]
    vocab = get_or_create_vocab_cache(
        records, words, cache_path=str(BASE_DIR / f"{dataset}_vocab_cache.pt")
    )
    return records, vocab


@lru_cache(maxsize=256)
def session_pool(dataset, session_id):
    records, _ = dataset_resources(dataset)
    # Reproduce the session even after eviction, without storing mutable RNG state.
    rng = random.Random(f"{dataset}:{session_id}")
    pool = rng.sample(records, min(250, len(records)))
    ids = json.dumps([post["id"] for post in pool]).encode()
    return pool, hashlib.sha256(ids).hexdigest()


@app.get("/feed")
def get_feed(
    dataset: Literal["debater", "allsides", "tweet_eval", "youtube"] = "debater",
    mode: Literal["standard", "balanced"] = "standard",
    weight: float = Query(default=0.5, ge=0, le=1),
    session_id: UUID | None = None,
):
    session_id = session_id or uuid4()
    # Serialize cold loads per dataset, not ranking requests.
    with resource_locks[dataset]:
        _, vocab = dataset_resources(dataset)
        pool, pool_id = session_pool(dataset, session_id)
    words = DATASET_CONFIG[dataset]["query_words"]
    balanced = mode == "balanced"
    posts = submodular_rerank(
        pool, words, lambda_stance=weight if balanced else 0.0,
        lambda_topic=0.3 if balanced else 0.0, k=10, vocab_cache=vocab,
    )
    metrics = evaluate_feed(posts, words, vocab_cache=vocab)
    metrics["unique_topics"] = len({str(post["topic"]).lower() for post in posts})
    return {
        "dataset": dataset, "session_id": session_id, "pool_id": pool_id,
        "candidate_count": len(pool), "posts": posts, "metrics": metrics,
    }
