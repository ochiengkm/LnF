package com.finder.LnF.document;

import org.springframework.stereotype.Service;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class PinAttemptService {

    private static final int MAX_ATTEMPTS = 5;
    private final ConcurrentHashMap<String, AtomicInteger> attempts = new ConcurrentHashMap<>();

    public boolean isLocked(String documentNo) {
        AtomicInteger count = attempts.get(documentNo);
        return count != null && count.get() >= MAX_ATTEMPTS;
    }

    public void recordFailure(String documentNo) {
        attempts.computeIfAbsent(documentNo, k -> new AtomicInteger(0)).incrementAndGet();
    }

    public void resetAttempts(String documentNo) {
        attempts.remove(documentNo);
    }
}
