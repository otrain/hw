import time
from threading import Lock


class TTLCache:
    def __init__(self, ttl_seconds: int = 900):
        self._store: dict = {}
        self._timestamps: dict = {}
        self._ttl = ttl_seconds
        self._lock = Lock()

    def get(self, key: str):
        with self._lock:
            if key in self._store:
                if time.time() - self._timestamps[key] < self._ttl:
                    return self._store[key]
                del self._store[key]
                del self._timestamps[key]
        return None

    def set(self, key: str, value):
        with self._lock:
            self._store[key] = value
            self._timestamps[key] = time.time()

    def invalidate(self, key: str):
        with self._lock:
            self._store.pop(key, None)
            self._timestamps.pop(key, None)

    def invalidate_all(self):
        with self._lock:
            self._store.clear()
            self._timestamps.clear()
