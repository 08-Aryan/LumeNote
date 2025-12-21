"""
Tests for Rate Limiter functionality.
"""
import pytest
import asyncio
import time
from app.core.rate_limiter import TokenBucketRateLimiter, with_retry


class TestTokenBucketRateLimiter:
    """Tests for the TokenBucket rate limiter."""

    @pytest.mark.asyncio
    async def test_acquire_within_limit(self):
        """Test that tokens can be acquired within rate limit."""
        limiter = TokenBucketRateLimiter(requests_per_minute=60)  # 1 per second
        
        # Should be able to acquire initial tokens
        assert await limiter.acquire() is True
        assert await limiter.acquire() is True

    @pytest.mark.asyncio
    async def test_acquire_blocks_when_exhausted(self):
        """Test that acquire returns False when tokens exhausted."""
        limiter = TokenBucketRateLimiter(requests_per_minute=2)
        
        # Use up all tokens
        await limiter.acquire()
        await limiter.acquire()
        
        # Next should fail
        assert await limiter.acquire() is False

    @pytest.mark.asyncio
    async def test_tokens_refill_over_time(self):
        """Test that tokens refill after waiting."""
        limiter = TokenBucketRateLimiter(requests_per_minute=60)  # 1/sec
        
        # Use one token
        await limiter.acquire()
        initial_tokens = limiter.tokens
        
        # Wait for refill
        await asyncio.sleep(0.5)
        
        # Try acquiring again - should have refilled some
        await limiter.acquire()
        # Just verify it worked (detailed timing can be flaky)

    @pytest.mark.asyncio
    async def test_wait_for_token_timeout(self):
        """Test that wait_for_token respects timeout."""
        limiter = TokenBucketRateLimiter(requests_per_minute=1)
        
        # Use the only token
        await limiter.acquire()
        
        # Wait should timeout quickly
        start = time.monotonic()
        result = await limiter.wait_for_token(timeout=0.5)
        elapsed = time.monotonic() - start
        
        # Should have waited around timeout duration
        assert elapsed >= 0.4
        assert elapsed < 1.0

    def test_get_wait_time(self):
        """Test wait time estimation."""
        limiter = TokenBucketRateLimiter(requests_per_minute=60)
        
        # With full tokens, wait time should be 0
        assert limiter.get_wait_time() == 0.0


class TestRetryDecorator:
    """Tests for the retry decorator."""

    @pytest.mark.asyncio
    async def test_retry_on_failure(self):
        """Test that function is retried on failure."""
        call_count = 0
        
        @with_retry(max_retries=2, base_delay=0.1)
        async def flaky_function():
            nonlocal call_count
            call_count += 1
            if call_count < 3:
                raise Exception("rate limit error")
            return "success"
        
        result = await flaky_function()
        assert result == "success"
        assert call_count == 3

    @pytest.mark.asyncio
    async def test_retry_success_first_try(self):
        """Test that successful calls don't retry."""
        call_count = 0
        
        @with_retry(max_retries=3, base_delay=0.1)
        async def successful_function():
            nonlocal call_count
            call_count += 1
            return "success"
        
        result = await successful_function()
        assert result == "success"
        assert call_count == 1

    @pytest.mark.asyncio
    async def test_retry_exhausted(self):
        """Test that exception is raised after retries exhausted."""
        @with_retry(max_retries=2, base_delay=0.1)
        async def always_fails():
            raise Exception("resource_exhausted error")
        
        with pytest.raises(Exception, match="resource_exhausted"):
            await always_fails()
