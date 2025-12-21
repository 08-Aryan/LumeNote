"""
Rate Limiter with Retry Logic for AI API calls.
Implements token bucket algorithm and exponential backoff.
"""
import asyncio
import time
import logging
from functools import wraps
from typing import TypeVar, Callable, Any
from collections import deque

logger = logging.getLogger(__name__)

T = TypeVar('T')


class TokenBucketRateLimiter:
    """
    Token bucket rate limiter for controlling API request rates.
    Thread-safe async implementation.
    """
    
    def __init__(self, requests_per_minute: int = 10):
        self.rpm = int(requests_per_minute)
        self.tokens = self.rpm
        self.max_tokens = self.rpm
        self.last_refill = time.monotonic()
        self._lock = asyncio.Lock()
        self.request_times: deque = deque(maxlen=self.rpm)
    
    async def acquire(self) -> bool:
        """
        Acquire a token. Returns True if successful, False if rate limited.
        """
        async with self._lock:
            now = time.monotonic()
            
            # Refill tokens based on elapsed time
            elapsed = now - self.last_refill
            tokens_to_add = elapsed * (self.rpm / 60.0)
            self.tokens = min(self.max_tokens, self.tokens + tokens_to_add)
            self.last_refill = now
            
            if self.tokens >= 1:
                self.tokens -= 1
                self.request_times.append(now)
                return True
            
            return False
    
    async def wait_for_token(self, timeout: float = 30.0) -> bool:
        """
        Wait until a token is available or timeout is reached.
        """
        start = time.monotonic()
        while time.monotonic() - start < timeout:
            if await self.acquire():
                return True
            await asyncio.sleep(0.5)
        return False
    
    def get_wait_time(self) -> float:
        """
        Estimate time until next token is available.
        """
        if self.tokens >= 1:
            return 0.0
        return (1 - self.tokens) * (60.0 / self.rpm)


def with_retry(
    max_retries: int = 3,
    base_delay: float = 1.0,
    max_delay: float = 30.0,
    exponential_base: float = 2.0,
    retryable_errors: tuple = (Exception,)
):
    """
    Decorator for async functions with exponential backoff retry.
    
    Args:
        max_retries: Maximum number of retry attempts
        base_delay: Initial delay between retries (seconds)
        max_delay: Maximum delay between retries (seconds)
        exponential_base: Base for exponential backoff calculation
        retryable_errors: Tuple of exception types that should trigger retry
    """
    def decorator(func: Callable[..., T]) -> Callable[..., T]:
        @wraps(func)
        async def wrapper(*args, **kwargs) -> T:
            last_exception = None
            
            for attempt in range(max_retries + 1):
                try:
                    return await func(*args, **kwargs)
                except retryable_errors as e:
                    last_exception = e
                    
                    # Check for rate limit errors specifically
                    error_str = str(e).lower()
                    is_rate_limit = any(x in error_str for x in [
                        'resource_exhausted', 
                        'rate limit', 
                        'quota exceeded',
                        '429'
                    ])
                    
                    if attempt < max_retries:
                        delay = min(
                            base_delay * (exponential_base ** attempt),
                            max_delay
                        )
                        
                        # Add jitter to prevent thundering herd
                        import random
                        jitter = random.uniform(0, delay * 0.1)
                        delay += jitter
                        
                        if is_rate_limit:
                            # Longer delay for rate limits
                            delay = min(delay * 2, max_delay)
                        
                        logger.warning(
                            f"Retry {attempt + 1}/{max_retries} for {func.__name__} "
                            f"after {delay:.2f}s. Error: {str(e)[:100]}"
                        )
                        
                        await asyncio.sleep(delay)
                    else:
                        logger.error(
                            f"All {max_retries} retries exhausted for {func.__name__}. "
                            f"Final error: {str(e)}"
                        )
            
            raise last_exception
        
        return wrapper
    return decorator


# Global rate limiter instance
_rate_limiter: TokenBucketRateLimiter | None = None


def get_rate_limiter(rpm: int = 10) -> TokenBucketRateLimiter:
    """Get or create the global rate limiter instance."""
    global _rate_limiter
    if _rate_limiter is None:
        _rate_limiter = TokenBucketRateLimiter(requests_per_minute=rpm)
    return _rate_limiter
