package com.finder.LnF.document;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class PinAttemptService {

    private static final int MAX_ATTEMPTS = 5;
    private static final long LOCK_DURATION_SECONDS = 30 * 60L; // 30 minutes

    private record AttemptRecord(int count, Instant lockedAt) {}

    private final ConcurrentHashMap<String, AttemptRecord> attempts = new ConcurrentHashMap<>();

    public boolean isLocked(String documentNo) {
        AttemptRecord record = attempts.get(documentNo);
        if (record == null || record.count() < MAX_ATTEMPTS) return false;
        if (Instant.now().isAfter(record.lockedAt().plusSeconds(LOCK_DURATION_SECONDS))) {
            attempts.remove(documentNo);
            return false;
        }
        return true;
    }

    public void recordFailure(String documentNo) {
        attempts.compute(documentNo, (k, existing) -> {
            int newCount = (existing == null ? 0 : existing.count()) + 1;
            Instant lockTime = (newCount >= MAX_ATTEMPTS) ? Instant.now() : (existing != null ? existing.lockedAt() : null);
            return new AttemptRecord(newCount, lockTime);
        });
    }

    public void resetAttempts(String documentNo) {
        attempts.remove(documentNo);
    }
}
